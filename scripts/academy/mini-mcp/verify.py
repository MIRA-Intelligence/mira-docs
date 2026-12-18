"""Offline integration test of our two local ZIPs with an unpacked MIRA release."""

import asyncio
import os
import runpy
import subprocess
import sys
import tempfile
from importlib.metadata import version
from pathlib import Path
from zipfile import ZipFile

OUT = Path(__file__).resolve().parents[3] / "static/academy-media/practice/mcp"


async def verify(root, release):
    sys.path.insert(0, str(release))
    from mira_engine.mcp_hub import bundle
    from mira_engine.config.schema import PythonRuntimeConfig
    from mcp import ClientSession, StdioServerParameters
    from mcp.client.stdio import stdio_client

    assert Path(bundle.__file__).resolve() == release / "mira_engine/mcp_hub/bundle.py"
    assert bundle.bundles_root().resolve() == root / "mira/mcp"
    print("bundle:", bundle.__file__, "Python:", sys.version.split()[0], "mcp:", version("mcp"))
    source = root / "source"
    with ZipFile(OUT / "mae-source.zip") as archive:
        archive.extractall(source)
    original = runpy.run_path(str(source / "mae.py"))["mae"]
    assert subprocess.check_output([sys.executable, "mae.py"], cwd=source, text=True).strip() == "2.0"

    token = bundle.new_token()
    skipped = bundle.stage_archive(OUT / "mae-mcp.zip", token)
    plan = bundle.read_plan(token, skipped)
    assert plan.source == "manifest" and plan.skipped_entries == 0
    assert (plan.name, plan.python, plan.entry, plan.tool_timeout) == ("mae", "3.11", "server.py", 30)
    assert not (plan.requirements or plan.env or plan.inputs)
    print("plan:", plan.source, plan.name, plan.python, plan.entry, plan.tool_timeout)
    config = await bundle.install_bundle(
        plan, name=plan.name, entry=plan.entry, env=plan.env,
        python_cfg=PythonRuntimeConfig(cache_dir=str(root / "cache")), log=print,
    )
    dest = Path(config.cwd)
    assert dest == root / "mira/mcp/mae"
    assert (dest / "mae.py").read_bytes() == (source / "mae.py").read_bytes()
    subprocess.run([config.command, "check.py"], cwd=dest, check=True, timeout=20)

    server = StdioServerParameters(command=config.command, args=config.args, cwd=dest, env=config.env)
    async with asyncio.timeout(30), stdio_client(server) as (reader, writer):
        async with ClientSession(reader, writer) as client:
            info = await client.initialize()
            tools = [t.name for t in (await client.list_tools()).tools]
            print("protocol:", info.protocolVersion, "service:", info.serverInfo.version, "tools:", tools)
            assert tools == ["mae"]
            assert info.serverInfo.version == (source / "VERSION").read_text().strip() == "1.0.0"
            for predicted, expected in [([12, 19, 33], 2.0), ([10, 20, 30], 0.0), ([10, 20, 31.5], 0.5)]:
                args = {"actual": [10, 20, 30], "predicted": predicted}
                result = await client.call_tool("mae", args)
                print(args, original(**args), result.structuredContent)
                assert original(**args) == expected
                assert not result.isError and result.structuredContent == {"result": expected}
                assert result.content[0].text == str(expected)
            for actual, predicted in [([10, 20, 30], [10, 20]), ([], []), ([True], [1])]:
                error = await client.call_tool("mae", {"actual": actual, "predicted": predicted})
                assert error.isError
                print("rejected:", actual, predicted, error.content[0].text)


if __name__ == "__main__":
    if not __debug__ or len(sys.argv) != 2:
        raise SystemExit("Usage: python -IB verify.py /path/to/unpacked-release")
    release = Path(sys.argv[1]).resolve(strict=True)
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp).resolve()
        os.chdir(root)
        path = os.environ["PATH"]
        os.environ.clear()
        os.environ.update(
            HOME=str(root), MIRA_HOME=str(root / "mira"), TMPDIR=str(root),
            PATH=os.pathsep.join([str(Path(sys._base_executable).parent), path]),
            PYTHONDONTWRITEBYTECODE="1", UV_OFFLINE="1", UV_PYTHON_DOWNLOADS="never",
            UV_NO_CONFIG="1", UV_CACHE_DIR=str(root / "cache"),
        )
        asyncio.run(verify(root, release))

"""Package only the listed files, with stable metadata and a single copy of the method."""

from pathlib import Path
from zipfile import ZipFile, ZipInfo

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[2] / "static/academy-media/practice/mcp"
SHARED = ["LICENSE", "VERSION", "STUDY.md", "example.json", "mae.py"]


def build(name, folder, extras):
    path = OUT / name
    with ZipFile(path, "w") as archive:
        for filename in sorted(SHARED + ["README.md", "USAGE.md"] + extras):
            src = HERE / ("source" if filename in SHARED else folder) / filename
            info = ZipInfo(filename)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, src.read_bytes())
    print(path)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    build("mae-source.zip", "source", [])
    build("mae-mcp.zip", "service", ["mira-mcp.json", "server.py", "check.py"])

"""Run one local MCP exchange using only the Python standard library."""

import json
import subprocess
import sys
from pathlib import Path

from mae import mae

root = Path(__file__).resolve().parent
sample = json.loads((root / "example.json").read_text(encoding="utf-8"))
requests = [
    {"id": 1, "method": "initialize", "params": {
        "protocolVersion": "2025-06-18", "capabilities": {},
        "clientInfo": {"name": "academy-check", "version": "1.0.0"},
    }},
    {"method": "notifications/initialized"},
    {"id": 2, "method": "tools/list"},
    {"id": 3, "method": "tools/call", "params": {"name": "mae", "arguments": sample}},
]
messages = "".join(json.dumps({"jsonrpc": "2.0", **r}) + "\n" for r in requests)
run = subprocess.run(
    [sys.executable, "-B", "server.py"], cwd=root, input=messages,
    text=True, stdout=subprocess.PIPE, check=True, timeout=10,
)
init, listing, call = [json.loads(line)["result"] for line in run.stdout.splitlines()]
tools = [tool["name"] for tool in listing["tools"]]
if call.get("isError"):
    raise SystemExit(call["content"][0]["text"])
original = mae(**sample)
received = call["structuredContent"]["result"]
print(f"tools={tools}  original={original}  MCP={received}")
if init["protocolVersion"] != "2025-06-18" or tools != ["mae"] or received != original:
    raise SystemExit("MCP check failed")

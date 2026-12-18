"""Single-tool teaching server: MCP 2025-06-18 over newline-delimited stdio."""

import json
import sys
from pathlib import Path

from mae import mae

VERSION = Path(__file__).with_name("VERSION").read_text(encoding="utf-8").strip()
NUMBERS = {"type": "array", "minItems": 1, "items": {"type": "number"}}
TOOL = {
    "name": "mae",
    "description": "Mean absolute error of two equally long lists in matching order.",
    "inputSchema": {
        "type": "object",
        "properties": {"actual": NUMBERS, "predicted": NUMBERS},
        "required": ["actual", "predicted"],
        "additionalProperties": False,
    },
    "outputSchema": {
        "type": "object",
        "properties": {"result": {"type": "number"}},
        "required": ["result"],
    },
}


def dispatch(method, params):
    if method == "initialize":
        return {"result": {
            "protocolVersion": "2025-06-18",
            "serverInfo": {"name": "mae", "version": VERSION},
            "capabilities": {"tools": {}},
        }}
    if method == "ping":
        return {"result": {}}
    if method == "tools/list":
        return {"result": {"tools": [TOOL]}}
    if method == "tools/call":
        if not isinstance(params, dict) or params.get("name") != "mae":
            return {"error": {"code": -32602, "message": "Expected tool mae"}}
        args = params.get("arguments")
        if not isinstance(args, dict) or set(args) != {"actual", "predicted"}:
            return {"error": {"code": -32602, "message": "Expected actual and predicted"}}
        try:
            value = mae(**args)
        except (ValueError, OverflowError) as exc:
            return {"result": {"isError": True, "content": [{"type": "text", "text": str(exc)}]}}
        return {"result": {
            "content": [{"type": "text", "text": str(value)}],
            "structuredContent": {"result": value},
        }}
    return {"error": {"code": -32601, "message": "Method not found"}}


def serve():
    for line in sys.stdin.buffer:
        try:
            request = json.loads(line)
        except ValueError:
            reply = {"id": None, "error": {"code": -32700, "message": "Parse error"}}
        else:
            if not isinstance(request, dict) or request.get("jsonrpc") != "2.0" or not isinstance(request.get("method"), str):
                reply = {"id": None, "error": {"code": -32600, "message": "Invalid request"}}
            elif "id" not in request:
                continue  # Notifications such as notifications/initialized have no reply.
            else:
                reply = {"id": request["id"], **dispatch(request["method"], request.get("params"))}
        print(json.dumps({"jsonrpc": "2.0", **reply}, allow_nan=False), flush=True)


if __name__ == "__main__":
    serve()

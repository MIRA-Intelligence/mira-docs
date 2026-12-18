"""Paid Doubao Seed TTS 3.0 narration. Never invoked by the site build."""

import argparse
import base64
import hashlib
import http.client
import json
from pathlib import Path
import re
import uuid

ROOT = Path(__file__).resolve().parents[2]
MODEL = "doubao-seed-tts-3.0"
VOICES = {
    "zhixing": "multi_female_zhixingnv_v3_uranus_bigtts",
    "yunzhou": "multi_male_m191_v3_uranus_bigtts",
    "lingling": "multi_female_lingling_v3_uranus_bigtts",
}
SAMPLE = (
    "第一次打开米拉，咱们先试试，能不能让它回你一句话。"
    "看到这个欢迎窗口了吗？如果你还没有 API Key，点蓝色的按钮，直接用米拉账号登录就行。"
    "这时浏览器会打开一个新页面。先别急着点确认，看看两边的登录码，是不是一样？"
    "核对好以后，回到米拉，新建一条对话，发一句“你好”。"
    "收到回复，就可以开始了。"
)


def read_key():
    # Parse just the requested field. Never source the file as a shell script.
    path = ROOT / "academy/tts-key.env"
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        match = re.fullmatch(
            r"""\s*(?:export\s+)?api_key\s*=\s*(['"]?)([^\s'"]+)\1\s*(?:#.*)?""",
            line,
            re.I,
        )
        if match:
            return match[2]
    raise ValueError("Missing API_KEY in academy/tts-key.env")


def fail(status, event):
    # Only report structured error codes, never headers, echoed text or raw responses.
    error = event.get("error") or {}
    code = str(error.get("code", "")) if isinstance(error, dict) else ""
    safe = code if re.fullmatch(r"[a-zA-Z0-9_.-]{1,64}", code) else "unknown"
    raise RuntimeError(f"Doubao HTTP {status}, code={safe}")


def synthesize(text, voice="lingling", *, chapter=False, allow_paid=False):
    payload = {
        "model_id": MODEL,
        "language_code": "zh",
        "text": text,
        "voice_settings": {
            "speed": 1.0,
            "instructions": [
                "自然亲切的普通话，像坐在同事旁边带着他操作软件。语气轻松，重点清晰，问句有自然起伏，不要播音腔。"
            ],
            "fidelity_boost": True,
        },
        "output_format": {"format": "mp3", "sample_rate": 24000, "bit_rate": 160000},
    }
    if chapter:
        payload["enable_subtitle"] = True
    body = json.dumps(payload, ensure_ascii=False).encode()
    speaker = VOICES[voice]
    digest = hashlib.sha256(speaker.encode() + body).hexdigest()[:16]
    folder = ROOT / (".drafts/doubao" if chapter else "academy/previews")
    output = folder / f"{voice}-{digest}.mp3"
    if output.is_file() and output.stat().st_size:
        return output
    if not allow_paid:
        raise RuntimeError(
            "Missing narration cache. Use --synthesize to authorize paid Doubao requests."
        )

    conn = http.client.HTTPSConnection("voice.cn-beijing.volces.com", timeout=90)
    audio = bytearray()
    alignment = []
    ready = False
    try:
        conn.request(
            "POST",
            f"/api/v3/text-to-speech/{speaker}/streaming",
            body,
            {
                "X-Api-Key": read_key(),
                "X-Request-Id": str(uuid.uuid4()),
                "Content-Type": "application/json",
            },
        )
        response = conn.getresponse()
        if response.status != 200:
            try:
                event = json.loads(response.read(16384))
            except ValueError:
                event = {}
            fail(response.status, event)
        for line in response:
            if not line.strip():
                continue
            event = json.loads(line)
            kind = event.get("event")
            if kind == "error":
                fail(response.status, event)
            if kind == "ready":
                ready = True
            if kind == "audio" and ready:
                audio.extend(base64.b64decode(event["audio"], validate=True))
            if kind == "alignment":
                alignment.append(
                    {"text": event.get("text", ""), "words": event.get("words", [])}
                )
            if kind == "final":
                if event.get("reason") != "TTS_STREAM_FINAL_REASON_CLOSED" or not audio:
                    raise RuntimeError("Incomplete speech result")
                break
        else:
            raise RuntimeError("Missing final event; refusing to save incomplete audio")
    finally:
        conn.close()

    output.parent.mkdir(parents=True, exist_ok=True)
    if chapter:
        output.with_suffix(".json").write_text(
            json.dumps(alignment, ensure_ascii=False), encoding="utf-8"
        )
    temp = output.with_suffix(".part")
    temp.write_bytes(audio)
    temp.replace(output)
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("voice", choices=VOICES)
    args = parser.parse_args()
    try:
        print(synthesize(SAMPLE, args.voice, allow_paid=True))
    except RuntimeError as error:
        parser.exit(1, f"{error}\n")
    except Exception as error:
        parser.exit(1, f"Speech generation failed: {type(error).__name__}\n")

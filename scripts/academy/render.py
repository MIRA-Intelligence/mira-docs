"""Build Academy video, chapter metadata, poster and captions from one timeline."""

import csv
import hashlib
import json
import math
import os
from pathlib import Path
import subprocess
import textwrap
import wave
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
TMP = ROOT / ".drafts"
FRAMES = TMP / "academy-frames"
SHOTS = json.loads((FRAMES / "frames.json").read_text())
MEDIA = ROOT / "static/academy-media"
MODEL = TMP / "kokoro-int8-multi-lang-v1_1"
FONT = os.getenv("ACADEMY_FONT", "/System/Library/Fonts/Hiragino Sans GB.ttc")
FPS, RATE = 20, 24000
W, H = 1280, 720
INK, MUTED, BLUE = "#162340", "#455677", "#4744cc"
WHITE = "#ffffff"
ACCENTS = ["#5244ce", "#1751ab", "#08726a"]
LESSONS = json.loads(Path(__file__).with_name("lessons.json").read_text())


@lru_cache
def font(size, bold=False):
    return ImageFont.truetype(FONT, size, index=2 if bold else 0)


def text(d, x, y, label, size, color=INK, bold=False, anchor="lm"):
    f = font(size, bold)
    d.text((x, y), label, font=f, fill=color, anchor=anchor)


@lru_cache
def narrator():
    import sherpa_onnx as so

    kokoro = so.OfflineTtsKokoroModelConfig(
        model=str(next(MODEL.glob("*.onnx"))),
        tokens=str(MODEL / "tokens.txt"),
        voices=str(MODEL / "voices.bin"),
        lexicon=f"{MODEL}/lexicon-us-en.txt,{MODEL}/lexicon-zh.txt",
    )
    return so.OfflineTts(
        so.OfflineTtsConfig(
            model=so.OfflineTtsModelConfig(kokoro=kokoro, num_threads=4),
            max_num_sentences=1,
        )
    )


def speak(line):
    # Spell out labels that otherwise interrupt Mandarin pronunciation.
    line = line.replace("Bundle", "bundle").replace("Windows", "windows")
    sid = int(os.getenv("ACADEMY_SPEAKER", "3"))
    cache = TMP / f"speech-{sid}-{hashlib.sha256(line.encode()).hexdigest()[:16]}.npy"
    if cache.exists():
        return np.load(cache)
    audio = narrator().generate(line, sid=sid, speed=1.02)
    x = np.array(audio.samples, dtype=np.float32)
    assert audio.sample_rate == RATE and np.isfinite(x).all() and x.size > RATE
    signal = np.flatnonzero(np.abs(x) > 0.006)
    x = x[max(0, signal[0] - 1200) : signal[-1] + 2400]
    x = x * (0.78 / np.max(np.abs(x)))
    np.save(cache, x)
    return x


def timestamp(frames):
    ms = frames * 1000 // FPS
    return f"00:{ms // 60000:02d}:{ms // 1000 % 60:02d}.{ms % 1000:03d}"


def wrap(line, language):
    if language == "en":
        return textwrap.fill(line, width=49, break_long_words=False)
    if len(line) <= 24:
        return line
    candidates = [
        i + 1
        for i, c in enumerate(line)
        if c in "，。；？" and 0.3 * len(line) < i < 0.7 * len(line)
    ]
    split = (
        min(candidates, key=lambda i: abs(i - len(line) / 2))
        if candidates
        else len(line) // 2
    )
    return line[:split] + "\n" + line[split:]


def timeline(lesson):
    cursor, chapters, scenes, sound = 0, [], [], []
    cues = {lang: ["WEBVTT\n"] for lang in ["zh", "en"]}
    for chapter in lesson["chapters"]:
        chapters.append(dict(start=cursor / FPS, zh=chapter["zh"], en=chapter["en"]))
        for scene, title, zh, en in chapter["steps"]:
            samples = speak(zh)
            count = max(4 * FPS, math.ceil((len(samples) / RATE + 0.9) * FPS))
            print(
                lesson["id"],
                scene,
                f"{len(samples) / RATE:.2f}s / {count / FPS:.2f}s",
                flush=True,
            )
            padded = np.zeros(count * RATE // FPS, dtype=np.float32)
            padded[RATE // 4 : RATE // 4 + len(samples)] = samples
            sound.append(padded)
            scenes.append((scene, title, count))
            caption = (
                zh.replace("米拉智能服务", "Mira AI")
                .replace("米拉", "Mira")
                .replace("深度求索", "DeepSeek")
            )
            # Native controls can push bottom captions over the composer or
            # the highlighted button. Use the free area above those controls.
            placement = ""
            if scene in {"chat", "type", "send", "askModel", "student", "critic", "supervisor"}:
                placement = " line:38%"
            elif scene in {"own", "switch", "test", "fetch", "primary", "mention", "add"}:
                placement = " line:18%"
            for lang, line in [("zh", caption), ("en", en)]:
                cues[lang].append(
                    f"{timestamp(cursor + 2)} --> {timestamp(cursor + count - 4)}{placement}\n{wrap(line, lang)}\n"
                )
            cursor += count
    name = lesson["id"]
    for lang, lines in cues.items():
        (MEDIA / f"{name}.{lang}.vtt").write_text("\n".join(lines), encoding="utf-8")
    with wave.open(str(TMP / f"{name}.wav"), "wb") as f:
        f.setparams((1, 2, RATE, 0, "NONE", ""))
        f.writeframes((np.concatenate(sound) * 32767).astype("<i2").tobytes())
    return scenes, dict(id=name, duration=cursor / FPS, chapters=chapters)


@lru_cache
def background():
    y, x = np.mgrid[:H, :W]
    tint = np.exp(-((x - W) ** 2 + y * y) / (640**2))
    return Image.fromarray(
        np.uint8(np.array([246, 248, 255]) - tint[:, :, None] * [25, 22, 3])
    )


def cover(lesson, number, shift=0):
    image = Image.new("RGB", (W, H), "#111932")
    d = ImageDraw.Draw(image)
    color = ["#afadff", "#8acaff", "#69e4d1"][number - 1]
    for r in range(130, 580, 54):
        d.ellipse((1105 - r, 265 - r, 1105 + r, 265 + r), outline="#2e3b60", width=2)
    for i in range(3):
        r, a = 184 + 108 * i, 1.7 + 1.32 * i + shift
        x, y = 1105 + math.cos(a) * r, 265 + math.sin(a) * r
        d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=color)
    text(d, 76, 80, "MIRA  /  ACADEMY", 29, WHITE, True)
    text(d, 76, 222, f"实操课    {number:02d}    /    03", 27, color, True)
    text(d, 72, 325, lesson["title"], 71, WHITE, True)
    text(d, 78, 428, lesson["subtitle"], 34, "#d0d9f6")
    d.rounded_rectangle((78, 502, 277, 551), 24, fill="#283654")
    text(d, 177, 526, "MIRA   0.6.0", 22, WHITE, True, "mm")
    text(d, 1105, 255, f"{number:02d}", 126, color, True, "mm")
    return image


with (MEDIA / "hospitals.csv").open() as f:
    COUNTS = {
        (row["hospital"], row["severity"]): (int(row["recovered"]), int(row["total"]))
        for row in csv.DictReader(f)
    }


def infographic(d, scene, color):
    if scene in ("download", "mac", "windows"):
        for i, (key, platform, file, hint) in enumerate(
            [
                (
                    "mac",
                    "Mac  ·  Apple Silicon",
                    "MIRA-bundle-0.6.0-mac-arm64.dmg",
                    "打开 .dmg   →   拖入「应用程序」",
                ),
                (
                    "windows",
                    "Windows  ·  x64",
                    "MIRA-bundle-0.6.0-win-x64-setup.zip",
                    "全部解压   →   运行安装程序",
                ),
            ]
        ):
            y = 146 + i * 198
            active = scene in (key, "download")
            d.rounded_rectangle(
                (105, y, 1175, y + 177),
                22,
                fill=WHITE,
                outline=color if active else "#d8dfef",
                width=3,
            )
            text(d, 148, y + 40, platform, 26, color if active else MUTED, True)
            text(d, 148, y + 93, file, 35, INK if active else MUTED, True)
            text(d, 148, y + 143, hint, 22, MUTED)
        return
    rows = []
    for label in ["X", "Y"]:
        a, b = [COUNTS[(label, s)] for s in ("mild", "severe")]
        values = [a, b, (a[0] + b[0], a[1] + b[1])]
        rows.append(
            [f"医院 {label}"]
            + [
                f"{m}/{n}" if scene in ("data", "data2") else f"{m / n:.0%}"
                for m, n in values
            ]
        )
    if scene == "weighted":
        for row in rows:
            row[3] = f"{(int(row[1][:-1]) + int(row[2][:-1])) / 2:g}%"
    xs = [208, 480, 775, 1045]
    d.rounded_rectangle(
        (76, 159, 1204, 490), 26, fill=WHITE, outline="#d0d9ed", width=2
    )
    for j, s in enumerate(
        ["虚构数据", "轻症", "重症", "等权平均" if scene == "weighted" else "总体"]
    ):
        text(d, xs[j], 208, s, 27, MUTED, True, "mm")
    for i, row in enumerate(rows):
        y = 305 + 116 * i
        d.line((100, y - 54, 1180, y - 54), fill="#e3e9f5", width=2)
        for j, value in enumerate(row):
            accent = (scene == "strata" and j in (1, 2)) or (
                scene in ("weighted", "totals") and j == 3
            )
            if accent:
                d.rounded_rectangle(
                    (xs[j] - 112, y - 40, xs[j] + 112, y + 40), 16, fill="#dcf6f0"
                )
            text(
                d,
                xs[j],
                y,
                value,
                41 if j else 31,
                color if accent else INK,
                True,
                "mm",
            )
    footer = {
        "data": "分子：康复人数     /     分母：收治人数",
        "data2": "练习材料   ·   hospitals.csv   /   三条可复制的提示词",
        "totals": "先合计人数，再计算总体康复率",
        "strata": "两个分组里，Y 都比 X 高 10 个百分点",
        "weighted": "轻症和重症各占 50% 时的假设结果",
        "end": "辛普森悖论   ·   总体趋势与分组趋势可能相反",
    }
    text(d, 640, 548, footer[scene], 26, color, True, "mm")


def frame_base(scene, title, number, step, total, shot):
    img = background().copy()
    d = ImageDraw.Draw(img)
    color = ACCENTS[number - 1]
    text(d, 46, 38, f"MIRA ACADEMY    /    0{number}", 21, color, True)
    text(d, 46, 88, title, 38, INK, True)
    text(d, 1234, 38, "MIRA 0.6.0    ·    演示数据", 19, MUTED, False, "rm")
    text(d, 1234, 88, f"{step:02d}   /   {total:02d}", 24, color, True, "rm")
    target = None
    if shot:
        src = Image.open(FRAMES / shot[0]).convert("RGB")
        scale = min(1176 / src.width, 456 / src.height, 1)
        w, h = round(src.width * scale), round(src.height * scale)
        left, top = (W - w) // 2, 354 - h // 2
        d.rounded_rectangle(
            (left - 2, top - 2, left + w + 2, top + h + 2), 16, fill="#ced7ec"
        )
        mask = Image.new("L", (w, h), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), 14, fill=255)
        img.paste(src.resize((w, h), Image.Resampling.LANCZOS), (left, top), mask)
        if shot[1]:
            x, y, tw, th = [round(s * scale * 2) for s in shot[1]]
            target = (left + x - 5, top + y - 5, left + x + tw + 5, top + y + th + 5)
    else:
        infographic(d, scene, color)
    return img, target


def render(lesson, number, scenes):
    name = lesson["id"]
    cover(lesson, number).save(MEDIA / f"{name}.jpg", quality=94, subsampling=0)
    command = [
        "ffmpeg",
        "-nostdin",
        "-y",
        "-loglevel",
        "error",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{W}x{H}",
        "-r",
        str(FPS),
        "-i",
        "pipe:0",
        "-i",
        str(TMP / f"{name}.wav"),
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "17",
        "-pix_fmt",
        "yuv420p",
        "-g",
        str(2 * FPS),
        "-c:a",
        "aac",
        "-b:a",
        "96k",
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=8",
        "-ar",
        "48000",
        "-movflags",
        "+faststart",
        "-metadata",
        f"title=MIRA Academy · {lesson['title']}",
        str(MEDIA / f"{name}.mp4"),
    ]
    color = ACCENTS[number - 1]
    previous = None
    with subprocess.Popen(command, stdin=subprocess.PIPE) as proc:
        for step, (scene, title, count) in enumerate(scenes):
            print("Rendering", name, scene, flush=True)
            shot = SHOTS.get(scene)
            images = []
            if scene != "cover":
                sources = list(zip(shot["files"], shot["targets"])) if shot else [None]
                images = [
                    frame_base(scene, title, number, step, len(scenes) - 1, s)
                    for s in sources
                ]
            for frame in range(count):
                t = frame / FPS
                if scene == "cover":
                    img = cover(lesson, number, shift=t * 0.085)
                else:
                    index = round(
                        min(1, max(0, (t - 0.8) / min(3.0, count / FPS - 1.5)))
                        * (len(images) - 1)
                    )
                    base, box = images[index]
                    img = base.copy()
                    d = ImageDraw.Draw(img)
                    if box:
                        x, y, r, b = box
                        if t > 0.62:
                            d.rounded_rectangle(box, 8, outline=color, width=3)
                        # Keep the pointer out of the text; ring indicates the current control.
                        cx, cy = r - 7, b - 6
                        ease = max(0, 1 - t / 0.85) ** 3
                        px, py = cx - 160 * ease, cy + 45 * ease
                        if 0.85 < t < 1.48:
                            radius = 8 + (t - 0.85) * 40
                            d.ellipse(
                                (cx - radius, cy - radius, cx + radius, cy + radius),
                                outline=color,
                                width=3,
                            )
                        points = [
                            (px + a, py + b)
                            for a, b in [
                                (0, 0),
                                (6, 31),
                                (13, 23),
                                (21, 37),
                                (28, 33),
                                (20, 19),
                                (31, 18),
                                (0, 0),
                            ]
                        ]
                        d.polygon(points, fill=INK)
                        d.line(points, fill=WHITE, width=2)
                    d.rectangle(
                        (
                            0,
                            H - 5,
                            W * (step - 1 + frame / count) / (len(scenes) - 1),
                            H,
                        ),
                        fill=color,
                    )
                    if frame < 6:
                        img = Image.blend(previous, img, (frame + 1) / 6)
                proc.stdin.write(img.tobytes())
            previous = img
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError(f"Encoding failed: {name}")


if __name__ == "__main__":
    media = []
    for number, lesson in enumerate(LESSONS, 1):
        scenes, metadata = timeline(lesson)
        media.append(metadata)
        render(lesson, number, scenes)
    data = ROOT / "src/data/academy.json"
    data.parent.mkdir(exist_ok=True)
    data.write_text(
        json.dumps(media, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

"""Build Academy video, chapter metadata, poster and captions from one timeline."""

import argparse
import csv
import hashlib
import json
import math
import os
from pathlib import Path
import re
import subprocess
import textwrap
import wave
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from doubao import synthesize

ROOT = Path(__file__).resolve().parents[2]
TMP = ROOT / ".drafts"
FRAMES = TMP / "academy-frames"
SHOTS = json.loads((FRAMES / "frames.json").read_text())
if (FRAMES / "research.json").exists():
    SHOTS.update(json.loads((FRAMES / "research.json").read_text()))
MEDIA = ROOT / "static/academy-media"
for key, filename in {
    "termsCard": "v060/terms.png",
    "projectName": "current/create-project.png",
    "report": "current/delivery-launch.png",
    "mcpHub": "v060/mcp.png",
}.items():
    SHOTS[key] = {"files": [ROOT / "static/img" / filename], "targets": [None]}
SHOTS["ratesChart"] = {"files": [MEDIA / "practice/csv/rates.png"], "targets": [None]}
FONT = os.getenv("ACADEMY_FONT", "/System/Library/Fonts/Hiragino Sans GB.ttc")
FPS, RATE = 20, 24000
W, H = 1280, 720
INK, MUTED, BLUE = "#162340", "#455677", "#4744cc"
WHITE = "#ffffff"
ACCENTS = [
    "#5244ce",
    "#1751ab",
    "#08726a",
    "#953d79",
    "#056883",
    "#096347",
    "#a44819",
    "#5c46ae",
]
LESSONS = [
    lesson
    for filename in ("lessons.json", "research.json")
    for lesson in json.loads(Path(__file__).with_name(filename).read_text())
]


@lru_cache
def font(size, bold=False):
    return ImageFont.truetype(FONT, size, index=2 if bold else 0)


def text(d, x, y, label, size, color=INK, bold=False, anchor="lm"):
    f = font(size, bold)
    d.text((x, y), label, font=f, fill=color, anchor=anchor)


def spoken(s):
    return re.sub(r"[\W_]", "", s).casefold()


def chapter_audio(steps, allow_paid):
    """Keep the uninterrupted performance. Place cuts in the gaps between words."""
    script = "\n".join(step[2] for step in steps)
    path = synthesize(script, chapter=True, allow_paid=allow_paid)
    events = json.loads(path.with_suffix(".json").read_text(encoding="utf-8"))
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-xerror",
            "-i",
            str(path),
            "-ac",
            "1",
            "-ar",
            str(RATE),
            "-f",
            "f32le",
            "pipe:1",
        ]
    )
    samples = np.frombuffer(raw, dtype="<f4")
    if not np.isfinite(samples).all() or not np.any(np.abs(samples) > 0.01):
        raise ValueError(f"Invalid audio in {path.name}")
    # Match the original input, including terms which TTS may normalize in words.
    combined = ""
    spans = {}
    for event in events:
        if not spoken(event["text"]):
            continue
        words = event["words"]
        if not words:
            raise ValueError(f"No word timings in {path.name}")
        spans[len(combined)] = (words[0]["startTime"], words[-1]["endTime"])
        combined += spoken(event["text"])
    if combined != spoken(script):
        raise ValueError(
            f"Transcript did not match {path.name}; inspect cached alignment"
        )
    total = math.ceil(len(samples) * FPS / RATE)
    cuts = [0]
    offset = 0
    for step in steps[:-1]:
        offset += len(spoken(step[2]))
        if offset not in spans:
            raise ValueError(f"Missing scene boundary after {step[0]} in {path.name}")
        before = spans[max(n for n in spans if n < offset)][1]
        after = spans[offset][0]
        cuts.append(round((before + after) * FPS / 2))
    cuts.append(total)
    counts = np.diff(cuts).tolist()
    if min(counts) < FPS or max(end for _, end in spans.values()) > total / FPS + 0.3:
        raise ValueError(f"Out-of-range timestamps in {path.name}")
    return np.pad(samples, (0, total * RATE // FPS - len(samples))), counts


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


def timeline(lesson, allow_paid=False):
    cursor, chapters, scenes, sound = 0, [], [], []
    cues = {lang: ["WEBVTT\n"] for lang in ["zh", "en"]}
    for chapter in lesson["chapters"]:
        chapters.append(dict(start=cursor / FPS, zh=chapter["zh"], en=chapter["en"]))
        audio, counts = chapter_audio(chapter["steps"], allow_paid)
        sound.append(audio)
        print(lesson["id"], chapter["zh"], "seconds:", sum(counts) / FPS, flush=True)
        for (scene, title, zh, en), count in zip(chapter["steps"], counts, strict=True):
            scenes.append((scene, title, count))
            caption = (
                zh.replace("米拉智能服务", "Mira AI")
                .replace("米拉", "Mira")
                .replace("深度求索", "DeepSeek")
            )
            # Native controls can push bottom captions over the composer or
            # the highlighted button. Use the free area above those controls.
            placement = ""
            if scene in {
                "chat",
                "type",
                "send",
                "askModel",
                "student",
                "critic",
                "supervisor",
                "litPrompt",
                "litCheck",
                "csvPrompt",
                "csvCompute",
                "csvPlot",
                "vaultPrompt",
                "paperPrompt",
            }:
                placement = " line:38%"
            elif scene in {
                "own",
                "switch",
                "test",
                "fetch",
                "primary",
                "mention",
                "add",
                "searchSkill",
                "paperSkill",
                "vaultChat",
                "vaultOutbound",
                "maeRead",
                "maeInspect",
                "maeCall",
                "deliveryCard",
                "budget",
            }:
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
        f.writeframes(
            (np.clip(np.concatenate(sound), -1, 1) * 32767).astype("<i2").tobytes()
        )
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
    color = [
        "#afadff",
        "#8acaff",
        "#69e4d1",
        "#ffaddd",
        "#84dff1",
        "#78eeb4",
        "#ffc586",
        "#c1afff",
    ][number - 1]
    for r in range(130, 580, 54):
        d.ellipse((1105 - r, 265 - r, 1105 + r, 265 + r), outline="#2e3b60", width=2)
    for i in range(3):
        r, a = 184 + 108 * i, 1.7 + 1.32 * i + shift
        x, y = 1105 + math.cos(a) * r, 265 + math.sin(a) * r
        d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=color)
    text(d, 76, 80, "MIRA  /  ACADEMY", 29, WHITE, True)
    text(d, 76, 222, f"实操课    {number:02d}    /    中文 AI 旁白", 27, color, True)
    size = min(71, int(800 / len(lesson["title"])))
    text(d, 72, 325, lesson["title"], size, WHITE, True)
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
    if scene in CARDS:
        rows = CARDS[scene]
        for i, (label, value) in enumerate(rows):
            # Keep identifiers and results above the native captions and controls.
            y = 134 + i * (340 // len(rows))
            height = 340 // len(rows) - 12
            d.rounded_rectangle(
                (60, y, 1220, y + height), 18, fill=WHITE, outline="#d0d9ed", width=2
            )
            text(d, 95, y + height // 2, label, 25, color, True)
            size = 32
            while d.textlength(value, font=font(size, True)) > 850:
                size -= 1
            text(d, 329, y + height // 2, value, size, INK, True)
        return
    if scene not in {
        "download",
        "mac",
        "windows",
        "data",
        "data2",
        "weighted",
        "totals",
        "strata",
        "end",
    }:
        raise ValueError(f"Missing capture for {scene}; run capture.cjs --research")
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


CARDS = {
    "citation": [
        ("题名", "The Interpretation of Interaction in Contingency Tables"),
        ("作者", "E. H. Simpson"),
        ("期刊", "JRSS Series B   ·   13 (2)   ·   238–241"),
        ("DOI", "10.1111/j.2517-6161.1951.tb00088.x"),
    ],
    "dates": [
        ("纸刊", "1951 年 7 月   ·   第 13 卷，第 2 期"),
        ("在线发布", "2018 年 12 月 5 日"),
        ("引用", "Simpson (1951)"),
    ],
    "evidence": [
        ("待核说法", "二阶交互作用为零，就能分别检验三个边际表？"),
        ("出版社摘要", "仅凭这个条件还不够。"),
        ("核对边界", "Summary 已核对，未核对正文推导。"),
    ],
    "limits": [
        ("01   标识", "用 DOI 对照出版社和 Crossref"),
        ("02   证据位置", "明确区分书目、摘要和正文"),
        ("03   未核实", "写下尚缺的证据，不猜页码或原始数据"),
    ],
    "rawData": [
        (f"{k}  ·  {s}", f"recovered   {m:>2}                    total   {n:>2}")
        for (k, s), (m, n) in COUNTS.items()
    ],
    "csvMath": [
        ("医院 X", "轻症 81 / 90     ·     重症 4 / 10"),
        ("合并人数", "(81 + 4) / (90 + 10) = 85%"),
        ("医院 Y", "(10 + 45) / (10 + 90) = 55%"),
    ],
    "csvFiles": [
        ("输入", "hospitals.csv    ·    4 行虚构数据"),
        ("表格", "rates.csv    ·    总体 85% / 55%"),
        ("图表", "rates.png    ·    等权假设 65% / 75%"),
    ],
    "vaultBoundary": [
        ("模型", "确认模型服务位于获准的环境"),
        ("工具", "确认接收方、内容和附件"),
        ("文件", "用虚构笔记先练习，避免使用真实隐私资料"),
    ],
    "reportCheck": [
        ("01   打开报告", "result/exports/experiment_report.md"),
        ("02   核对数字", "所选实验、指标、单位和输入是否一致？"),
        ("03   核对结论", "已有证据能支持什么？还缺哪些验证？"),
    ],
    "twoZips": [
        ("练习源码", "mae-source.zip   →   阅读方法，尝试封装"),
        ("手写参考包", "mae-mcp.zip   →   直接检查和安装"),
        ("版本与授权", "教学示例 1.0.0   ·   MIT   ·   非真实论文"),
    ],
    "maeMath": [
        ("实测（分钟）", "10             20             30"),
        ("预测（分钟）", "12             19             33"),
        ("绝对误差", "  2                1                3"),
        ("平均绝对误差", "(2 + 1 + 3) / 3 = 2 分钟"),
    ],
    "maeProof": [
        ("手算", "2 分钟"),
        ("原函数", "mae.py   →   2.0"),
        ("参考工具实测", "stdio   →   mae   →   2.0"),
        ("结论", "仅核对这组输入，不代表真实论文已复现"),
    ],
}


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
        chart = scene == "ratesChart"
        scale = min(1176 / src.width, (351 if chart else 456) / src.height, 1)
        w, h = round(src.width * scale), round(src.height * scale)
        left, top = (W - w) // 2, (304 if chart else 354) - h // 2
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
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--synthesize",
        action="store_true",
        help="Pay for uncached chapters with Doubao LingLing",
    )
    parser.add_argument("ids", nargs="*", help="Limit rendering to these lesson IDs")
    args = parser.parse_args()
    if set(args.ids) - {item["id"] for item in LESSONS}:
        parser.error("Unknown lesson ID")
    data = ROOT / "src/data/academy.json"
    existing = json.loads(data.read_text()) if data.exists() else []
    by_id = {item["id"]: item for item in existing}
    for number, lesson in enumerate(LESSONS, 1):
        if args.ids and lesson["id"] not in args.ids:
            continue
        scenes, metadata = timeline(lesson, args.synthesize)
        render(lesson, number, scenes)
        metadata["revision"] = hashlib.sha256(
            (MEDIA / f"{lesson['id']}.mp4").read_bytes()
        ).hexdigest()[:12]
        by_id[lesson["id"]] = metadata
    media = [by_id[item["id"]] for item in LESSONS if item["id"] in by_id]
    data.parent.mkdir(exist_ok=True)
    data.write_text(
        json.dumps(media, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

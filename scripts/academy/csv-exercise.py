"""Recompute the Academy 05 practice table and chart from four fictional groups."""

import csv
from fractions import Fraction
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


MEDIA = Path(__file__).resolve().parents[2] / "static" / "academy-media"
OUTPUT = MEDIA / "practice" / "csv"
HOSPITALS = ("X", "Y")
GROUPS = (
    ("总体", "康复人数合计 ÷ 收治人数合计"),
    ("轻症", "轻症康复人数 ÷ 轻症收治人数"),
    ("重症", "重症康复人数 ÷ 重症收治人数"),
    ("等权（假设值）", "轻症康复率与重症康复率各占 50%"),
)


def calculate():
    counts = {}
    with (MEDIA / "hospitals.csv").open(encoding="utf-8-sig", newline="") as source:
        for row in csv.DictReader(source):
            key = row["hospital"], row["severity"]
            recovered, total = int(row["recovered"]), int(row["total"])
            if key in counts or total <= 0 or not 0 <= recovered <= total:
                raise ValueError(f"重复分组或人数无效：{key}")
            counts[key] = recovered, total

    expected = {(h, s) for h in HOSPITALS for s in ("mild", "severe")}
    if counts.keys() != expected:
        raise ValueError(f"缺少或多出分组：{counts.keys() ^ expected}")

    rates = {}
    for hospital in HOSPITALS:
        mild = counts[hospital, "mild"]
        severe = counts[hospital, "severe"]
        overall = Fraction(mild[0] + severe[0], mild[1] + severe[1])
        m, s = Fraction(*mild), Fraction(*severe)
        rates[hospital] = (overall, m, s, (m + s) / 2)
    return rates


def percent(rate):
    return f"{float(rate * 100):.2f}".rstrip("0").rstrip(".") + "%"


def draw_chart(rates):
    image = Image.new("RGB", (1800, 840), "white")
    draw = ImageDraw.Draw(image)
    ink, muted = "#152943", "#495F76"
    colors = ("#2563CE", "#D96B21")
    labels = ("#184A9C", "#A3460B")
    font_path = "/System/Library/Fonts/Hiragino Sans GB.ttc"
    fonts = {n: ImageFont.truetype(font_path, n, index=2) for n in (28, 32, 36, 40, 52)}

    def text(x, y, value, size, color=ink, anchor="mm"):
        draw.text((x, y), value, font=fonts[size], fill=color, anchor=anchor)

    text(62, 70, "两家虚构医院的康复率", 52, anchor="lm")
    for i, hospital in enumerate(HOSPITALS):
        x = 1310 + i * 228
        draw.rounded_rectangle((x, 52, x + 36, 88), radius=6, fill=colors[i])
        text(x + 54, 70, f"医院 {hospital}", 36, anchor="lm")

    left, right, top, base = 156, 1740, 212, 660
    step = (right - left) // len(GROUPS)
    draw.rounded_rectangle((right - step + 10, 130, right, 750), radius=24, fill="#F0F4FA")
    for tick in range(0, 101, 25):
        y = base - round((base - top) * tick / 100)
        draw.line((left, y, right, y), fill="#DCE4EF" if tick else "#94A5BA", width=2)
        text(left - 22, y, f"{tick}%", 28, muted, "rm")

    for group, (name, _) in enumerate(GROUPS):
        center = left + group * step + step // 2
        text(center, 709, name, 36)
        for i, hospital in enumerate(HOSPITALS):
            rate = rates[hospital][group]
            x = center + (-66 if i == 0 else 66)
            y = base - round((base - top) * rate)
            if y < base:
                draw.rectangle((x - 54, y, x + 53, base - 1), fill=colors[i])
            text(x, y - 36, percent(rate), 40, labels[i])

    text(62, 797, "总体按各院的病例构成计算。等权为假设值：两院的轻症和重症各占 50%。", 32, muted, "lm")
    return image


if __name__ == "__main__":
    rates = calculate()
    chart = draw_chart(rates)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with (OUTPUT / "rates.csv").open("w", encoding="utf-8-sig", newline="") as table:
        writer = csv.writer(table)
        writer.writerow(["口径", *HOSPITALS, "康复率算法（虚构数据）"])
        for i, (name, method) in enumerate(GROUPS):
            writer.writerow([name, *(percent(rates[h][i]) for h in HOSPITALS), method])
    chart.save(OUTPUT / "rates.png")

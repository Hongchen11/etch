import json
import os

from PIL import Image, ImageDraw, ImageFont

BRANDING_FOLDER = os.path.dirname(os.path.abspath(__file__))
REPOSITORY_FOLDER = os.path.dirname(BRANDING_FOLDER)
SUMMARY_PATH = os.path.join(REPOSITORY_FOLDER, "benchmark", "results", "summary.json")
TOOLS_FOLDER = os.path.join(REPOSITORY_FOLDER, "benchmark", "results", "tools")
ARTWORK_PATH = os.path.join(BRANDING_FOLDER, "artwork", "bocklin-island-of-the-dead-night.jpg")
FONT_PATH = os.path.join(REPOSITORY_FOLDER, "applications", "landing", "src", "assets", "fonts", "gabarito-semibold.ttf")
OUTPUT_PATH = os.path.join(BRANDING_FOLDER, "readme", "comparison.jpg")

CANVAS_SIZE = (1080, 1350)
NIGHT = (11, 8, 9)
SURFACE = (18, 13, 15)
BLOOD = (224, 36, 59)
BONE = (243, 238, 233)
ASH = (166, 156, 152)
RULE = (52, 44, 47)

METRICS = [
    ("toolHook", "Hook", "per call"),
    ("toolTokens", "Tool", "tokens"),
    ("serverMemory", "Memory", "in use"),
    ("installedSize", "Installed", "size"),
]


def load_json(path):
    with open(path, encoding="utf-8") as file:
        return json.load(file)


def bar_value(summary, metric_id, label):
    metric = next(item for item in summary["metrics"] + summary["recall"] if item["id"] == metric_id)
    bar = next(item for item in metric["bars"] if item["label"] == label)
    return bar["value"], bar["text"]


def format_milliseconds(value):
    return "no hook" if value is None else f"{value:.1f} ms"


def format_count(value, text):
    if value is None:
        return "none" if text == "Not measured" else "n/a"
    return f"{value:,}"


def format_megabytes(value):
    if value >= 1000:
        return f"{value / 1000:.1f} GB"
    if value >= 100:
        return f"{value:.0f} MB"
    return f"{value:.1f} MB"


def format_cell(metric_id, value, text):
    if metric_id == "toolHook":
        return format_milliseconds(value)
    if metric_id == "toolTokens":
        return format_count(value, text)
    return format_megabytes(value)


def build_rows(summary):
    rows = []
    for tool in summary["tools"]:
        if not tool["measured"]:
            continue
        results = load_json(os.path.join(TOOLS_FOLDER, f"{tool['id']}.json"))
        recall = results["recall"]
        row = {
            "label": tool["label"],
            "highlight": tool["id"] == "etch",
            "cells": [format_cell(metric_id, *bar_value(summary, metric_id, tool["label"])) for metric_id, _, _ in METRICS],
            "top_five": f"{recall['hits_in_top_5']}/{recall['questions']}",
            "right_first": f"{recall['right_memory_first']}/{recall['questions']}",
        }
        rows.append(row)
    return rows


def unmeasured_labels(summary):
    return [tool["label"].split(" (")[0] for tool in summary["tools"] if not tool["measured"]]


def write_markdown_table(rows):
    header = ["Tool"] + [f"{first} {second}" for _, first, second in METRICS] + ["Top 5", "Right first"]
    lines = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    for row in rows:
        values = [row["label"]] + row["cells"] + [row["top_five"], row["right_first"]]
        lines.append("| " + " | ".join(values) + " |")
    return "\n".join(lines)


def draw_background():
    artwork = Image.open(ARTWORK_PATH).convert("RGB")
    scale = max(CANVAS_SIZE[0] / artwork.width, CANVAS_SIZE[1] / artwork.height)
    artwork = artwork.resize((round(artwork.width * scale), round(artwork.height * scale)))
    left = (artwork.width - CANVAS_SIZE[0]) // 2
    top = (artwork.height - CANVAS_SIZE[1]) // 2
    canvas = artwork.crop((left, top, left + CANVAS_SIZE[0], top + CANVAS_SIZE[1])).convert("RGBA")
    shade = Image.new("RGBA", CANVAS_SIZE, NIGHT + (170,))
    canvas = Image.alpha_composite(canvas, shade)
    glow = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    for offset in range(260):
        alpha = round(150 * (1 - offset / 260) ** 2)
        glow_draw.line([(0, CANVAS_SIZE[1] - 1 - offset), (CANVAS_SIZE[0], CANVAS_SIZE[1] - 1 - offset)], fill=BLOOD + (alpha,))
    return Image.alpha_composite(canvas, glow)


def draw_text_centered(draw, center_x, top, text, font, fill):
    width = draw.textlength(text, font=font)
    draw.text((center_x - width / 2, top), text, font=font, fill=fill)


def draw_table(draw, rows, fonts):
    name_left = 90
    column_left = 420
    column_width = 142
    centers = [column_left + column_width * index + column_width // 2 for index in range(len(METRICS))]
    draw.text((name_left, 270), "Tool", font=fonts["label"], fill=ASH)
    for center, (_, first_line, second_line) in zip(centers, METRICS):
        draw_text_centered(draw, center, 270, first_line, fonts["label"], ASH)
        draw_text_centered(draw, center, 298, second_line, fonts["label"], ASH)
    draw.line([(name_left, 336), (990, 336)], fill=RULE, width=2)
    top = 350
    for row in rows:
        name_fill = BONE if row["highlight"] else ASH
        value_fill = BLOOD if row["highlight"] else BONE
        draw.text((name_left, top + 22), row["label"], font=fonts["name"], fill=name_fill)
        for center, cell in zip(centers, row["cells"]):
            draw_text_centered(draw, center, top + 18, cell, fonts["value"], value_fill)
        draw.line([(name_left, top + 84), (990, top + 84)], fill=RULE, width=1)
        top += 84
    return top


def render():
    summary = load_json(SUMMARY_PATH)
    rows = build_rows(summary)
    canvas = draw_background()
    card = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    ImageDraw.Draw(card).rounded_rectangle((40, 40, 1040, 1310), radius=36, fill=SURFACE + (232,), outline=RULE + (255,), width=2)
    canvas = Image.alpha_composite(canvas, card)
    draw = ImageDraw.Draw(canvas)
    fonts = {
        "title": ImageFont.truetype(FONT_PATH, 60),
        "subtitle": ImageFont.truetype(FONT_PATH, 30),
        "label": ImageFont.truetype(FONT_PATH, 26),
        "name": ImageFont.truetype(FONT_PATH, 28),
        "value": ImageFont.truetype(FONT_PATH, 34),
        "footer": ImageFont.truetype(FONT_PATH, 24),
    }
    draw.text((90, 96), "Memory tools, measured", font=fonts["title"], fill=BONE)
    draw.text((90, 180), "Lower is better in every column.", font=fonts["subtitle"], fill=ASH)
    table_bottom = draw_table(draw, rows, fonts)
    measurement = summary["measurement"]
    draw.text((90, table_bottom + 36), f"Measured {measurement['date']}, quiet machine, Ryzen 5 5600X.", font=fonts["footer"], fill=ASH)
    draw.text((90, table_bottom + 74), f"Not measured: {', '.join(unmeasured_labels(summary))}.", font=fonts["footer"], fill=ASH)
    canvas.convert("RGB").save(OUTPUT_PATH, quality=92)
    print(write_markdown_table(rows))


if __name__ == "__main__":
    render()

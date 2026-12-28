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

CANVAS_SIZE = (1200, 1350)
PANEL_BOX = (70, 120, 1130, 1230)
NIGHT = (11, 8, 9)
SURFACE = (18, 13, 15)
BLOOD = (224, 36, 59)
BONE = (243, 238, 233)
ASH = (166, 156, 152)
RULE = (70, 60, 64)

LOWER_IS_BETTER = True
HIGHER_IS_BETTER = False

COLUMNS = [
    ("hook", "Hook", "per call", LOWER_IS_BETTER),
    ("tokens", "Tool", "tokens", LOWER_IS_BETTER),
    ("memory", "Memory", "in use", LOWER_IS_BETTER),
    ("installed", "Installed", "size", LOWER_IS_BETTER),
    ("top_five", "Top", "5", HIGHER_IS_BETTER),
    ("right_first", "Right", "first", HIGHER_IS_BETTER),
]

SUMMARY_METRIC_BY_COLUMN = {"hook": "toolHook", "tokens": "toolTokens", "memory": "serverMemory", "installed": "installedSize"}


def load_json(path):
    with open(path, encoding="utf-8") as file:
        return json.load(file)


def bar_value(summary, metric_id, label):
    metric = next(item for item in summary["metrics"] + summary["recall"] if item["id"] == metric_id)
    bar = next(item for item in metric["bars"] if item["label"] == label)
    return bar["value"], bar["text"]


def format_milliseconds(value):
    return "no hook" if value is None else f"{value:.1f} ms"


def format_tokens(value, text):
    if value is None:
        return "none" if text == "Not measured" else "n/a"
    return f"{value:,}"


def format_megabytes(value):
    if value >= 1000:
        return f"{value / 1000:.1f} GB"
    if value >= 100:
        return f"{value:.0f} MB"
    return f"{value:.1f} MB"


def format_measured_cell(column_key, value, text):
    if column_key == "hook":
        return format_milliseconds(value), value
    if column_key == "tokens":
        return format_tokens(value, text), value
    return format_megabytes(value), value


def build_cells(summary, tool, results):
    cells = {}
    for column_key in SUMMARY_METRIC_BY_COLUMN:
        value, text = bar_value(summary, SUMMARY_METRIC_BY_COLUMN[column_key], tool["label"])
        cells[column_key] = format_measured_cell(column_key, value, text)
    recall = results["recall"]
    cells["top_five"] = (f"{recall['hits_in_top_5']}/{recall['questions']}", recall["hits_in_top_5"])
    cells["right_first"] = (f"{recall['right_memory_first']}/{recall['questions']}", recall["right_memory_first"])
    return cells


def build_rows(summary):
    rows = []
    for tool in summary["tools"]:
        if not tool["measured"]:
            continue
        results = load_json(os.path.join(TOOLS_FOLDER, f"{tool['id']}.json"))
        rows.append({"id": tool["id"], "label": tool["label"], "cells": build_cells(summary, tool, results)})
    return rows


def best_values(rows):
    best = {}
    for key, _, _, lower_is_better in COLUMNS:
        numbers = [row["cells"][key][1] for row in rows if row["cells"][key][1] is not None]
        best[key] = min(numbers) if lower_is_better else max(numbers)
    return best


def is_best_for_etch(row, key, best):
    value = row["cells"][key][1]
    return row["id"] == "etch" and value is not None and value == best[key]


def unmeasured_labels(summary):
    return [tool["label"].split(" (")[0] for tool in summary["tools"] if not tool["measured"]]


def write_markdown_table(rows):
    header = ["Tool"] + [f"{first} {second}" for _, first, second, _ in COLUMNS]
    lines = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    for row in rows:
        values = [row["label"]] + [row["cells"][key][0] for key, _, _, _ in COLUMNS]
        lines.append("| " + " | ".join(values) + " |")
    return "\n".join(lines)


def draw_background():
    artwork = Image.open(ARTWORK_PATH).convert("RGB")
    scale = max(CANVAS_SIZE[0] / artwork.width, CANVAS_SIZE[1] / artwork.height)
    artwork = artwork.resize((round(artwork.width * scale), round(artwork.height * scale)))
    left = (artwork.width - CANVAS_SIZE[0]) // 2
    top = (artwork.height - CANVAS_SIZE[1]) // 2
    canvas = artwork.crop((left, top, left + CANVAS_SIZE[0], top + CANVAS_SIZE[1])).convert("RGBA")
    glow = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    for offset in range(300):
        alpha = round(120 * (1 - offset / 300) ** 2)
        glow_draw.line([(0, CANVAS_SIZE[1] - 1 - offset), (CANVAS_SIZE[0], CANVAS_SIZE[1] - 1 - offset)], fill=BLOOD + (alpha,))
    return Image.alpha_composite(canvas, glow)


def draw_text_centered(draw, center_x, top, text, font, fill):
    width = draw.textlength(text, font=font)
    draw.text((center_x - width / 2, top), text, font=font, fill=fill)


def column_centers():
    name_width = 290
    metric_width = (PANEL_BOX[2] - 44 - (PANEL_BOX[0] + 44) - name_width) / len(COLUMNS)
    start = PANEL_BOX[0] + 44 + name_width
    return [round(start + metric_width * index + metric_width / 2) for index in range(len(COLUMNS))]


def draw_table(draw, rows, fonts):
    name_left = PANEL_BOX[0] + 44
    centers = column_centers()
    best = best_values(rows)
    draw.text((name_left, 304), "Tool", font=fonts["label"], fill=ASH)
    for center, (_, first_line, second_line, _) in zip(centers, COLUMNS):
        draw_text_centered(draw, center, 292, first_line, fonts["label"], ASH)
        draw_text_centered(draw, center, 320, second_line, fonts["label"], ASH)
    right_edge = PANEL_BOX[2] - 44
    draw.line([(name_left, 360), (right_edge, 360)], fill=RULE, width=2)
    top = 372
    for row in rows:
        is_etch = row["id"] == "etch"
        draw.text((name_left, top + 24), row["label"], font=fonts["name"], fill=BONE if is_etch else ASH)
        for center, (key, _, _, _) in zip(centers, COLUMNS):
            value_fill = BLOOD if is_best_for_etch(row, key, best) else BONE
            draw_text_centered(draw, center, top + 20, row["cells"][key][0], fonts["value"], value_fill)
        draw.line([(name_left, top + 74), (right_edge, top + 74)], fill=RULE, width=1)
        top += 74
    return top


def render():
    summary = load_json(SUMMARY_PATH)
    rows = build_rows(summary)
    canvas = draw_background()
    panel = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    ImageDraw.Draw(panel).rounded_rectangle(PANEL_BOX, radius=32, fill=SURFACE + (165,), outline=RULE + (200,), width=2)
    canvas = Image.alpha_composite(canvas, panel)
    draw = ImageDraw.Draw(canvas)
    fonts = {
        "title": ImageFont.truetype(FONT_PATH, 56),
        "subtitle": ImageFont.truetype(FONT_PATH, 26),
        "label": ImageFont.truetype(FONT_PATH, 22),
        "name": ImageFont.truetype(FONT_PATH, 24),
        "value": ImageFont.truetype(FONT_PATH, 28),
        "footer": ImageFont.truetype(FONT_PATH, 21),
    }
    text_left = PANEL_BOX[0] + 44
    draw.text((text_left, 146), "Memory tools, measured", font=fonts["title"], fill=BONE)
    draw.text((text_left, 214), "Lower is better, except Top 5 and Right first, which are higher.", font=fonts["subtitle"], fill=ASH)
    draw.text((text_left, 246), "Red: Etch's best value among the tools that have one.", font=fonts["subtitle"], fill=ASH)
    table_bottom = draw_table(draw, rows, fonts)
    measurement = summary["measurement"]
    draw.text((text_left, table_bottom + 24), f"Measured {measurement['date']}, quiet machine, Ryzen 5 5600X.", font=fonts["footer"], fill=ASH)
    draw.text((text_left, table_bottom + 54), f"Not measured: {', '.join(unmeasured_labels(summary))}.", font=fonts["footer"], fill=ASH)
    canvas.convert("RGB").save(OUTPUT_PATH, quality=92)
    print(write_markdown_table(rows))


if __name__ == "__main__":
    render()

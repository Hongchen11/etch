import json
import os

from PIL import Image, ImageDraw, ImageFont

BRANDING_FOLDER = os.path.dirname(os.path.abspath(__file__))
REPOSITORY_FOLDER = os.path.dirname(BRANDING_FOLDER)
SUMMARY_PATH = os.path.join(REPOSITORY_FOLDER, "benchmark", "results", "summary.json")
TOOLS_FOLDER = os.path.join(REPOSITORY_FOLDER, "benchmark", "results", "tools")
ARTWORK_PATH = os.path.join(BRANDING_FOLDER, "artwork", "bocklin-island-of-the-dead-night.jpg")
FONT_PATH = os.path.join(BRANDING_FOLDER, "fonts", "Gabarito[wght].ttf")
OUTPUT_PATH = os.path.join(BRANDING_FOLDER, "readme", "comparison.jpg")

CANVAS_SIZE = (1600, 1100)
PANEL_BOX = (96, 70, 1504, 1062)
PANEL_PADDING = 56
NAME_WIDTH = 320
ROW_HEIGHT = 58
REGULAR_WEIGHT = 400
TITLE_WEIGHT = 600
NIGHT = (11, 8, 9)
SURFACE = (16, 11, 13)
BLOOD = (232, 52, 72)
BONE = (246, 241, 236)
MUTED = (206, 198, 194)
RULE = (74, 64, 68)

LOWER_IS_BETTER = True
HIGHER_IS_BETTER = False

COLUMNS = [
    ("hook", "Hook per call", LOWER_IS_BETTER),
    ("tokens", "Tool tokens", LOWER_IS_BETTER),
    ("memory", "Memory in use", LOWER_IS_BETTER),
    ("installed", "Installed size", LOWER_IS_BETTER),
    ("top_five", "Top 5", HIGHER_IS_BETTER),
    ("right_first", "Right first", HIGHER_IS_BETTER),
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
    for key, _, lower_is_better in COLUMNS:
        numbers = [row["cells"][key][1] for row in rows if row["cells"][key][1] is not None]
        best[key] = min(numbers) if lower_is_better else max(numbers)
    return best


def is_best_for_etch(row, key, best):
    value = row["cells"][key][1]
    return row["id"] == "etch" and value is not None and value == best[key]


def unmeasured_labels(summary):
    return [tool["label"].split(" (")[0] for tool in summary["tools"] if not tool["measured"]]


def write_markdown_table(rows):
    header = ["Tool"] + [title for _, title, _ in COLUMNS]
    lines = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    for row in rows:
        values = [row["label"]] + [row["cells"][key][0] for key, _, _ in COLUMNS]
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
    for offset in range(260):
        alpha = round(110 * (1 - offset / 260) ** 2)
        glow_draw.line([(0, CANVAS_SIZE[1] - 1 - offset), (CANVAS_SIZE[0], CANVAS_SIZE[1] - 1 - offset)], fill=BLOOD + (alpha,))
    return Image.alpha_composite(canvas, glow)


def load_font(size, weight):
    font = ImageFont.truetype(FONT_PATH, size)
    font.set_variation_by_axes([weight])
    return font


def draw_text_centered(draw, center_x, top, text, font, fill):
    width = draw.textlength(text, font=font)
    draw.text((center_x - width / 2, top), text, font=font, fill=fill)


def column_centers():
    left = PANEL_BOX[0] + PANEL_PADDING + NAME_WIDTH
    right = PANEL_BOX[2] - PANEL_PADDING
    width = (right - left) / len(COLUMNS)
    return [round(left + width * index + width / 2) for index in range(len(COLUMNS))]


def draw_table(draw, rows, fonts):
    name_left = PANEL_BOX[0] + PANEL_PADDING
    right_edge = PANEL_BOX[2] - PANEL_PADDING
    centers = column_centers()
    best = best_values(rows)
    header_top = 316
    draw.text((name_left, header_top), "Tool", font=fonts["label"], fill=MUTED)
    for center, (_, title, _) in zip(centers, COLUMNS):
        draw_text_centered(draw, center, header_top, title, fonts["label"], MUTED)
    rule_top = header_top + 44
    draw.line([(name_left, rule_top), (right_edge, rule_top)], fill=RULE, width=2)
    top = rule_top + 16
    row_height = ROW_HEIGHT
    for row in rows:
        is_etch = row["id"] == "etch"
        draw.text((name_left, top + 14), row["label"], font=fonts["name"], fill=BONE if is_etch else MUTED)
        for center, (key, _, _) in zip(centers, COLUMNS):
            value_fill = BLOOD if is_best_for_etch(row, key, best) else BONE
            draw_text_centered(draw, center, top + 15, row["cells"][key][0], fonts["value"], value_fill)
        draw.line([(name_left, top + row_height), (right_edge, top + row_height)], fill=RULE, width=1)
        top += row_height
    return top


def render():
    summary = load_json(SUMMARY_PATH)
    rows = build_rows(summary)
    canvas = draw_background()
    panel = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    ImageDraw.Draw(panel).rounded_rectangle(PANEL_BOX, radius=28, fill=SURFACE + (222,), outline=RULE + (255,), width=2)
    canvas = Image.alpha_composite(canvas, panel)
    draw = ImageDraw.Draw(canvas)
    fonts = {
        "title": load_font(56, TITLE_WEIGHT),
        "subtitle": load_font(26, REGULAR_WEIGHT),
        "label": load_font(24, REGULAR_WEIGHT),
        "name": load_font(26, REGULAR_WEIGHT),
        "value": load_font(28, REGULAR_WEIGHT),
        "footer": load_font(24, REGULAR_WEIGHT),
    }
    text_left = PANEL_BOX[0] + PANEL_PADDING
    draw.text((text_left, 118), "Memory tools, measured", font=fonts["title"], fill=BONE)
    draw.text((text_left, 206), "Lower is better, except Top 5 and Right first, which are higher.", font=fonts["subtitle"], fill=MUTED)
    draw.text((text_left, 246), "Red: Etch's best value among the tools that have one.", font=fonts["subtitle"], fill=MUTED)
    table_bottom = draw_table(draw, rows, fonts)
    measurement = summary["measurement"]
    draw.text((text_left, table_bottom + 26), f"Measured {measurement['date']}, quiet machine, Ryzen 5 5600X.", font=fonts["footer"], fill=MUTED)
    draw.text((text_left, table_bottom + 62), f"Not measured: {', '.join(unmeasured_labels(summary))}.", font=fonts["footer"], fill=MUTED)
    canvas.convert("RGB").save(OUTPUT_PATH, quality=92)
    print(write_markdown_table(rows))


if __name__ == "__main__":
    render()

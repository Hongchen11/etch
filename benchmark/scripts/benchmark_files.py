import json
import os

SCRIPTS_FOLDER = os.path.dirname(os.path.abspath(__file__))
DATASET_FOLDER = os.path.join(SCRIPTS_FOLDER, "..", "dataset")
RESULTS_FOLDER = os.path.join(SCRIPTS_FOLDER, "..", "results")


def read_questions():
    with open(os.path.join(DATASET_FOLDER, "questions.json")) as questions_file:
        return json.load(questions_file)


def write_result(name, result):
    lines = []
    for key, value in result.items():
        if isinstance(value, list):
            rows = ",\n".join("    " + json.dumps(row, ensure_ascii=False) for row in value)
            lines.append(f"  {json.dumps(key)}: [\n{rows}\n  ]")
        else:
            lines.append(f"  {json.dumps(key)}: {json.dumps(value, ensure_ascii=False)}")
    with open(os.path.join(RESULTS_FOLDER, f"{name}.json"), "w") as result_file:
        result_file.write("{\n" + ",\n".join(lines) + "\n}\n")


def contains_every_keyword(text, keywords):
    lowered = text.lower()
    return all(keyword.lower() in lowered for keyword in keywords)

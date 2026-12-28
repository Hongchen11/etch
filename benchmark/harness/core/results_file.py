import json
import os


def compact(value):
    return json.dumps(value)


def render(result):
    entries = []
    for key, value in result.items():
        if isinstance(value, list) and value:
            rows = ",\n".join(f"    {compact(row)}" for row in value)
            entries.append(f"  {compact(key)}: [\n{rows}\n  ]")
        elif isinstance(value, dict) and value:
            rows = ",\n".join(f"    {compact(name)}: {compact(inner)}" for name, inner in value.items())
            entries.append(f"  {compact(key)}: {{\n{rows}\n  }}")
        else:
            entries.append(f"  {compact(key)}: {compact(value)}")
    return "{\n" + ",\n".join(entries) + "\n}\n"


def write_json(path, result):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as result_file:
        result_file.write(render(result))

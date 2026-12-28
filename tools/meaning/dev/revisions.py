# usage: python3 -I revisions.py <etch binary> <work folder> <model or -> [--detail]
import json
import os
import re
import shutil
import subprocess
import sys

binary, work, model = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3]
here = os.path.dirname(os.path.abspath(__file__))
pairs = []
for name, first in (("changed_decisions", "new"), ("look_alike_decisions", "old")):
    with open(os.path.join(here, f"{name}.json")) as pairs_file:
        pairs += [{**pair, "first": first} for pair in json.load(pairs_file)]

shutil.rmtree(work, ignore_errors=True)
home, project = work + "/home", work + "/project"
os.makedirs(home + "/.etch/model")
os.makedirs(project + "/.git")
if model != "-":
    os.symlink(model, home + "/.etch/model/meaning.bin")


def run(*arguments):
    return subprocess.run([binary, *arguments], env={"HOME": home, "PATH": "/usr/bin:/bin"}, cwd=project, capture_output=True, text=True, check=True).stdout


def save(title, body):
    return int(re.search(r"#(\d+)", run("save", "--kind", "decision", "--", title, body)).group(1))


old_ids = [save(pair["old_title"], pair["old_body"]) for pair in pairs]
new_ids = [save(pair["new_title"], pair["new_body"]) for pair in pairs]

totals = {"new": {"new first": 0, "new returned": 0, "old returned": 0, "marked": 0}, "old": {"old first": 0, "old returned": 0, "marked": 0}}
characters = 0
for pair, old, new in zip(pairs, old_ids, new_ids):
    output = run("search", "--limit", "5", "--", pair["question"])
    characters += len(output)
    found = [int(found_id) for found_id in re.findall(r"^#(\d+) (?:goal|fix|preference|decision)", output, re.MULTILINE)]
    before = lambda first, second: first in found and (second not in found or found.index(first) < found.index(second))
    counts = totals[pair["first"]]
    counts["old returned"] += old in found
    counts["marked"] += f"older than #{new}" in output
    if pair["first"] == "new":
        counts["new first"] += before(new, old)
        counts["new returned"] += new in found
        passed = before(new, old)
    else:
        counts["old first"] += before(old, new)
        passed = before(old, new)
    if "--detail" in sys.argv and not passed:
        print(pair["first"], "|", pair["question"], "| old", old, "new", new, "| got", found)

changed = sum(pair["first"] == "new" for pair in pairs)
print(f"changed ({changed}):", totals["new"], f"| distinct ({len(pairs) - changed}):", totals["old"], f"| tokens {characters / 4 / len(pairs):.0f}")

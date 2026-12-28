# usage: python3 -I crowded.py <etch binary> <work folder> <model or ->
import json
import os
import re
import shutil
import subprocess
import sys

binary, work, model = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3]
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "crowded.json")) as memories_file:
    memories = json.load(memories_file)

shutil.rmtree(work, ignore_errors=True)
home, project = work + "/home", work + "/project"
os.makedirs(home + "/.etch/model")
os.makedirs(project + "/.git")
if model != "-":
    os.symlink(model, home + "/.etch/model/meaning.bin")


def run(*arguments):
    return subprocess.run([binary, *arguments], env={"HOME": home, "PATH": "/usr/bin:/bin"}, cwd=project, capture_output=True, text=True, check=True).stdout


ids = [int(re.search(r"#(\d+)", run("save", "--kind", "decision", "--", memory["title"], memory["body"])).group(1)) for memory in memories]
top, marks, characters = {1: 0, 3: 0, 5: 0}, 0, 0
for memory, memory_id in zip(memories, ids):
    output = run("search", "--", memory["question"])
    found = [int(found_id) for found_id in re.findall(r"^#(\d+) (?:goal|fix|preference|decision)", output, re.MULTILINE)]
    for rank in top:
        top[rank] += memory_id in found[:rank]
    marks += output.count("(older than")
    characters += len(output)

print(f"crowded: top 1/3/5 {top[1]}/{top[3]}/{top[5]} of {len(memories)} | older marks {marks} | tokens {characters / 4 / len(memories):.0f}")

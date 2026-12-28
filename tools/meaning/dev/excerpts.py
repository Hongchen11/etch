# usage: python3 -I excerpts.py <etch binary> <work folder> <model or -> [--detail]
import json
import os
import random
import re
import shutil
import subprocess
import sys

binary, work, model = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3]
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "long_memories.json")) as memories_file:
    memories = json.load(memories_file)

shutil.rmtree(work, ignore_errors=True)
home, project = work + "/home", work + "/project"
os.makedirs(home + "/.etch/model")
os.makedirs(project + "/.git")
if model != "-":
    os.symlink(model, home + "/.etch/model/meaning.bin")


def run(*arguments):
    return subprocess.run([binary, *arguments], env={"HOME": home, "PATH": "/usr/bin:/bin"}, cwd=project, capture_output=True, text=True, check=True).stdout


# agents report far more than they are asked about, so every body also gets their usual filler
FILLER = [
    "I kept the changes small and focused on what you asked for.",
    "I ran the formatter over the touched files.",
    "While reading the code I noticed a couple of older comments that no longer apply.",
    "Nothing in the public interface changed.",
    "I double checked the imports and removed one that was unused.",
    "The naming follows what the rest of the folder already does.",
    "If you prefer a different approach I can change it.",
    "I did not add new dependencies for this.",
    "There is room to simplify this further in a later change.",
    "I looked at the existing tests before writing any code.",
    "The diff is easy to review file by file.",
    "Todo quedó probado en mi entorno local sin errores.",
    "I left the configuration files as they were.",
    "Summary of the work is below.",
]
chooser = random.Random(5)


def pad(body):
    lines = body.split("\n")
    sentences = re.split(r"(?<=\.) ", lines[1]) if len(lines) > 1 else []
    for sentence in chooser.sample(FILLER, len(FILLER)):
        sentences.insert(chooser.randrange(len(sentences) + 1), sentence)
    return "\n".join([lines[0], " ".join(sentences), *lines[2:]])


for memory in memories:
    run("save", "--kind", "goal", "--", memory["title"], pad(memory["body"]))

answered, listed, characters = 0, 0, 0
questions = [(memory["title"], question) for memory in memories for question in memory["questions"]]
for title, question in questions:
    output = run("search", "--", question["q"])
    characters += len(output)
    has_answer = all(keyword.lower() in output.lower() for keyword in question["keywords"])
    has_memory = title.lower() in output.lower()
    answered += has_answer
    listed += has_memory
    if "--detail" in sys.argv and not has_answer:
        print("missed", "(memory listed)" if has_memory else "(memory not listed)", question["q"])

print(f"excerpts: answered {answered} of {len(questions)} | memory listed {listed} | tokens {characters / 4 / len(questions):.0f}")

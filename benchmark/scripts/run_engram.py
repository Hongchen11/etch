# Usage: run_engram.py memories.json
import json
import os
import shutil
import statistics
import subprocess
import sys

from benchmark_files import contains_every_keyword, read_questions, write_result

PROJECT = "shoplane"
ISOLATED_HOME = "/tmp/engram-benchmark-home"
ENGRAM_TYPES = {"decision": "decision", "fix": "bugfix", "preference": "preference", "location": "architecture", "setup": "config", "note": "discovery"}


def isolated_environment():
    shutil.rmtree(ISOLATED_HOME, ignore_errors=True)
    os.makedirs(ISOLATED_HOME)
    binary_folder = os.environ.get("ENGRAM_BIN_DIR", "/usr/local/bin")
    return dict(os.environ, HOME=ISOLATED_HOME, PATH=binary_folder + ":" + os.environ["PATH"], ENGRAM_PROJECT=PROJECT)


def save_memories(memories_path, environment):
    with open(memories_path) as memories_file:
        for memory in json.load(memories_file):
            engram_type = ENGRAM_TYPES.get(memory["kind"], "discovery")
            subprocess.run(["engram", "save", memory["title"], memory["body"], "--type", engram_type, "--project", PROJECT], env=environment, cwd="/tmp", stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)


def score_match_mode(match_mode, questions, environment):
    rows, token_counts = [], []
    for question in questions:
        command = ["engram", "search", question["question"], "--project", PROJECT, "--limit", "5", "--match", match_mode]
        output = subprocess.run(command, env=environment, cwd="/tmp", capture_output=True, text=True).stdout
        rows.append({"id": question["id"], "hit": contains_every_keyword(output, question["keywords"])})
        token_counts.append(len(output) / 4)
    hits = sum(row["hit"] for row in rows)
    return {"recall_at_5": round(hits / len(questions), 3), "hits": hits, "avg_tokens_returned": round(statistics.mean(token_counts)), "rows": rows}


def main():
    environment = isolated_environment()
    save_memories(sys.argv[1], environment)
    questions = read_questions()
    for match_mode in ("any", "all"):
        result = score_match_mode(match_mode, questions, environment)
        write_result(f"engram_search_{match_mode}", result)
        print(match_mode, json.dumps({key: value for key, value in result.items() if key != "rows"}))


main()

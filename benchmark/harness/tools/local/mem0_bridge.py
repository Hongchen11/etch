import json
import os
import sys

from mem0 import Memory

DATA = os.path.join(os.environ["HOME"], "mem0-data")
CONFIGURATION = {
    "vector_store": {"provider": "qdrant", "config": {"path": os.path.join(DATA, "qdrant"), "on_disk": True, "embedding_model_dims": 384}},
    "embedder": {"provider": "fastembed", "config": {"model": "BAAI/bge-small-en-v1.5", "embedding_dims": 384}},
    "history_db_path": os.path.join(DATA, "history.db"),
}


def answer(memory, message):
    project = message["project"]
    if message["operation"] == "add":
        return memory.add(message["text"], user_id=project, infer=False)["results"][0]["id"]
    if message["operation"] == "update":
        memory.update(message["identifier"], message["text"])
        return None
    if message["operation"] == "history":
        return memory.history(message["identifier"])
    found = memory.search(message["text"], filters={"user_id": project}, top_k=message["limit"])
    return [result["memory"] for result in found["results"]]


def main():
    replies = sys.stdout
    sys.stdout = sys.stderr
    os.makedirs(DATA, exist_ok=True)
    memory = Memory.from_config(CONFIGURATION)
    for line in sys.stdin:
        replies.write(json.dumps(answer(memory, json.loads(line)), default=str) + "\n")
        replies.flush()


main()

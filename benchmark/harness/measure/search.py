import re
import time

from core.payloads import QUESTIONS, read_json
from core.timing import count_tokens, spread

REPEATS = 5
STOP_WORDS = frozenset("a an the is are was were do does did we our i you it to of in on for and or with what which where when how why who should be use uses used that this from by at as if not can have has there".split())


def content_words(question):
    return [word for word in re.findall(r"[a-z0-9_./-]+", question.lower()) if word.strip(".") not in STOP_WORDS]


def contains_every_keyword(text, keywords):
    lowered = text.lower()
    return all(keyword.lower() in lowered for keyword in keywords)


def measure_search(tool, sandbox, client):
    questions = read_json(QUESTIONS)
    for question in questions:
        tool.search(sandbox, client, question["question"])
    milliseconds, answers = [], []
    for repeat in range(REPEATS):
        for question in questions:
            started = time.perf_counter()
            answer = tool.search(sandbox, client, question["question"])
            milliseconds.append((time.perf_counter() - started) * 1000)
            if repeat == 0:
                answers.append((question, answer))
    hits = sum(contains_every_keyword(answer, question["keywords"]) for question, answer in answers)
    return {
        "latency": spread(milliseconds),
        "questions": len(questions),
        "hits_in_top_5": hits,
        "recall_at_5": round(hits / len(questions), 3),
        "tokens_per_search": round(sum(count_tokens(answer) for _, answer in answers) / len(answers)),
    }

from core.payloads import QUESTIONS, SEED_MEMORIES, read_json
from core.tokens import count_tokens
from phases.scoring import contains_every_keyword


def seed_memories(session):
    for memory in read_json(SEED_MEMORIES):
        session.save(memory["title"], memory["body"], kind=memory["kind"])
    session.finish_seeding()


def score_question(session, question):
    heard = len(session.mcp.answers) if session.mcp else 0
    results = session.search(question["question"], 5)
    text = "\n".join(results)
    received = "".join(session.mcp.answers[heard:]) if session.mcp else text
    single = next((position + 1 for position, result in enumerate(results) if contains_every_keyword(result, question["keywords"])), None)
    return {"id": question["id"], "hit": contains_every_keyword(text, question["keywords"]), "rank": single, "tokens": count_tokens(received)}


def score_recall(session):
    rows = [score_question(session, question) for question in read_json(QUESTIONS)]
    return {
        "questions": len(rows),
        "hits_in_top_5": sum(row["hit"] for row in rows),
        "recall_at_5": round(sum(row["hit"] for row in rows) / len(rows), 3),
        "right_memory_first": sum(row["rank"] == 1 for row in rows),
        "tokens_per_search": round(sum(row["tokens"] for row in rows) / len(rows)),
        "misses": [row["id"] for row in rows if not row["hit"]],
        "rows": rows,
    }

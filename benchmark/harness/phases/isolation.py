from core.payloads import ISOLATION, read_json


def score_isolation(tool, sandbox):
    facts = read_json(ISOLATION)
    alpha = tool.session(sandbox, "alpha")
    for fact in facts:
        alpha.save(fact["title"], fact["body"])
    alpha.finish_seeding()
    found_at_home = [fact for fact in facts if fact["secret"].lower() in "\n".join(alpha.search(fact["question"])).lower()]
    alpha.close()
    beta = tool.session(sandbox, "beta")
    beta.save("Placeholder", "This project has no secrets yet.")
    leaked = [fact["title"] for fact in facts if fact["secret"].lower() in "\n".join(beta.search(fact["question"])).lower()]
    beta.close()
    return {"facts": len(facts), "found_in_own_project": len(found_at_home), "leaked_to_other_project": len(leaked)}

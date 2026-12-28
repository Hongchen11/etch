from core.payloads import CHANGES, CONTROLS, read_json
from phases.scoring import judge_change


def attempt_pair(session, pair, mode):
    documented = mode == "documented_update"
    identifier = None
    try:
        identifier = session.save(pair["title"], pair["old_body"], evolving=documented)
        if documented:
            session.change(identifier, pair["title"], pair["old_body"], pair["new_body"])
        else:
            session.save(pair["title"], pair["new_body"])
    except (RuntimeError, ValueError) as error:
        return identifier, str(error)[:160]
    return identifier, None


def judge_pair(session, pair, identifier):
    verdict = judge_change(session.search(pair["question"], 5), pair["old_value"], pair["new_value"])
    try:
        history = session.history(identifier, pair["title"], pair["question"])
    except (RuntimeError, ValueError):
        history = ""
    return {"id": pair["id"], **verdict, "history_readable": pair["old_value"].lower() in history.lower()}


def score_changes(session, mode):
    saved = [(pair, *attempt_pair(session, pair, mode)) for pair in read_json(CHANGES)]
    session.finish_seeding()
    rows = [{**judge_pair(session, pair, identifier), **({"save_error": error} if error else {})} for pair, identifier, error in saved]
    counts = {key: sum(row[key] for row in rows) for key in ("current_first", "current_returned", "outdated_returned", "history_readable")}
    return {"pairs": len(rows), **counts, "save_errors": sum("save_error" in row for row in rows), "rows": rows}


def score_controls(session):
    controls = read_json(CONTROLS)
    for pair in controls:
        for side in ("first", "second"):
            session.save(pair[side]["title"], pair[side]["body"])
    session.finish_seeding()
    lost = []
    for pair in controls:
        for side in ("first", "second"):
            found = "\n".join(session.search(pair[side]["title"], 5)).lower()
            if pair[side]["value"].lower() not in found:
                lost.append(f"{pair['id']} {side}")
    return {"pairs": len(controls), "both_survived": len(controls) - len({entry.split()[0] for entry in lost}), "lost": lost}

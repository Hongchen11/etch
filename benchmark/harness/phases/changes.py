import re

from core.payloads import CHANGES, CONTROLS, read_json
from phases.scoring import first_position, judge_change, squeeze

# a tool may name what a memory replaced; that line is a label, not the old memory coming back
REPLACED_LABEL = re.compile(r"^replaces #\d+: .*$", re.MULTILINE)


def attempt_pair(session, pair, mode):
    documented = mode == "documented_update"
    identifier = None
    topic = pair["topic"] if documented else None
    try:
        identifier = session.save(pair["old_title"], pair["old_body"], topic=topic)
        if documented:
            session.change(identifier, pair)
        else:
            session.save(pair["new_title"], pair["new_body"])
    except (RuntimeError, ValueError) as error:
        return identifier, str(error)[:160]
    return identifier, None


def judge_pair(session, pair, identifier):
    found = "\n".join(session.search(pair["question"], 5))
    results = [REPLACED_LABEL.sub("", found)]
    old_markers = (pair["old_title"], pair["old_body"])
    named_only = first_position(squeeze(found), old_markers) >= 0 and first_position(squeeze(results[0]), old_markers) < 0
    verdict = judge_change(results, old_markers, (pair["new_title"], pair["new_body"]))
    try:
        history = session.history(identifier, pair)
    except (RuntimeError, ValueError):
        history = ""
    return {"id": pair["id"], **verdict, "old_named_as_replaced": named_only, "history_readable": squeeze(pair["old_body"]) in squeeze(history)}


def score_changes(session, mode):
    saved = [(pair, *attempt_pair(session, pair, mode)) for pair in read_json(CHANGES)]
    session.finish_seeding()
    rows = [{**judge_pair(session, pair, identifier), **({"save_error": error} if error else {})} for pair, identifier, error in saved]
    counts = {key: sum(row[key] for row in rows) for key in ("current_first", "current_returned", "outdated_returned", "old_named_as_replaced", "history_readable")}
    missed = [row["id"] for row in rows if not row["current_first"]]
    outdated = [row["id"] for row in rows if row["outdated_returned"]]
    return {"pairs": len(rows), **counts, "not_current_first": missed, "outdated_pairs": outdated, "save_errors": sum("save_error" in row for row in rows), "rows": rows}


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

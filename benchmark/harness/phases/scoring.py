import re

STOP_WORDS = frozenset("a an the is are was were do does did we our i you it to of in on for and or with what which where when how why who should be use uses used that this from by at as if not can have has had there long many much under".split())


def content_words(question):
    return [word for word in re.findall(r"[a-z0-9_./-]+", question.lower()) if word.strip(".") not in STOP_WORDS]


def contains_every_keyword(text, keywords):
    lowered = text.lower()
    return all(keyword.lower() in lowered for keyword in keywords)


def judge_change(results, old_value, new_value):
    text = "\n".join(results).lower()
    old_position, new_position = text.find(old_value.lower()), text.find(new_value.lower())
    return {
        "current_first": new_position >= 0 and (old_position < 0 or new_position < old_position),
        "current_returned": new_position >= 0,
        "outdated_returned": old_position >= 0,
    }

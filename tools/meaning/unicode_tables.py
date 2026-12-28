import sys

REMOVED = 1
SPACE = 2
ISOLATED = 3
FIRST_SURROGATE = 0xD800
LAST_SURROGATE = 0xDFFF


def build_unicode_tables(tokenizer):
    class_ranges = []
    replacements = []

    for codepoint in range(sys.maxunicode + 1):
        if FIRST_SURROGATE <= codepoint <= LAST_SURROGATE:
            continue

        character_class, replacement = probe_character(tokenizer, chr(codepoint))

        if character_class:
            extend_ranges(class_ranges, codepoint, character_class)
        if replacement is not None and replacement != chr(codepoint):
            replacements.append((codepoint, replacement.encode("utf-8")))

    return class_ranges, replacements


def probe_character(tokenizer, character):
    normalized = tokenizer.normalizer.normalize_str(f"a{character}a")
    words = [word for word, _ in tokenizer.pre_tokenizer.pre_tokenize_str(normalized)]

    if len(words) == 1:
        inner = words[0][1:-1]
        return (0, inner) if inner else (REMOVED, None)
    if len(words) == 2:
        return SPACE, None

    return ISOLATED, "".join(words[1:-1])


def extend_ranges(class_ranges, codepoint, character_class):
    if class_ranges and class_ranges[-1][1] == codepoint - 1 and class_ranges[-1][2] == character_class:
        class_ranges[-1][1] = codepoint
        return

    class_ranges.append([codepoint, codepoint, character_class])

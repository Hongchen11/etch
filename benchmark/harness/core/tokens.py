import tiktoken

TOKENIZER = "o200k_base (tiktoken)"
ENCODING = tiktoken.get_encoding("o200k_base")


def count_tokens(text):
    return len(ENCODING.encode(text, disallowed_special=()))

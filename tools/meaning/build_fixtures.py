# /// script
# requires-python = ">=3.10"
# dependencies = ["tokenizers==0.23.3", "safetensors==0.8.0", "numpy==2.5.5", "huggingface_hub==2.8.0"]
# ///
import json
from pathlib import Path

import numpy as np

from golden_texts import GOLDEN_TEXTS, SIMILARITY_PAIRS
from model_file import pack_model
from pinned_model import PinnedModel, can_split_a_mixed_word, is_latin, weigh_by_length
from unicode_tables import build_unicode_tables

FIXTURE_DIMENSIONS = 32
LARGEST_TOKEN_COUNT = 512
FIXTURES = Path(__file__).resolve().parents[2] / "packages" / "meaning" / "tests" / "fixtures"


def tokenize_originally(model, text):
    tokens = model.tokenizer.encode(text, add_special_tokens=False).tokens

    return [token for token in tokens if token != "[UNK]"][:LARGEST_TOKEN_COUNT]


def has_word_character(token):
    return any(character.isalnum() for character in token)


def embed_originally(model, text):
    rows = [model.vocabulary[token] for token in tokenize_originally(model, text) if is_latin(token) and has_word_character(token)]
    mean = weigh_by_length(model.embeddings[rows, :FIXTURE_DIMENSIONS]).mean(axis=0)

    return mean / np.linalg.norm(mean)


def format_one_case_per_line(golden):
    sections = [f'"{name}": [\n' + ",\n".join(json.dumps(case, ensure_ascii=False) for case in cases) + "\n]" for name, cases in golden.items()]

    return "{\n" + ",\n".join(sections) + "\n}\n"


def main():
    model = PinnedModel()
    used = {token for text in GOLDEN_TEXTS for token in tokenize_originally(model, text) if token in model.vocabulary} | {"[PAD]"}
    by_id = sorted(used, key=model.vocabulary.get)
    with_vectors = [token for token in by_id if is_latin(token)]
    without_vectors = [token for token in by_id if not is_latin(token) and can_split_a_mixed_word(token)]
    vectors = weigh_by_length(model.embeddings[[model.vocabulary[token] for token in with_vectors], :FIXTURE_DIMENSIONS])

    golden = {
        "tokenizations": [{"text": text, "tokens": [token for token in tokenize_originally(model, text) if is_latin(token)]} for text in GOLDEN_TEXTS],
        "similarities": [{"left": left, "right": right, "similarity": float(embed_originally(model, left) @ embed_originally(model, right))} for left, right in SIMILARITY_PAIRS],
    }

    FIXTURES.mkdir(parents=True, exist_ok=True)
    FIXTURES.joinpath("model.bin").write_bytes(pack_model(with_vectors + without_vectors, vectors, *build_unicode_tables(model.tokenizer)))
    FIXTURES.joinpath("golden.json").write_text(format_one_case_per_line(golden), encoding="utf-8")


if __name__ == "__main__":
    main()

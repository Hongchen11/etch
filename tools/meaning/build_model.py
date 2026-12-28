# /// script
# requires-python = ">=3.12"
# dependencies = ["tokenizers==0.23.3", "safetensors==0.8.0", "numpy==2.5.5", "huggingface_hub==2.8.0"]
# ///
import argparse
import hashlib
import os
import sys
import tempfile

import numpy as np

from model_file import pack_model
from pinned_model import PinnedModel, can_split_a_mixed_word, is_latin, weigh_by_length
from unicode_tables import build_unicode_tables


VECTOR_DIMENSIONS = 224


def reduce_dimensions(vectors, dimensions):
    centered = vectors - vectors.mean(axis=0)
    _, _, rotation = np.linalg.svd(centered, full_matrices=False)

    return vectors @ rotation[:dimensions].T


def build_model(dimensions):
    model = PinnedModel()
    by_id = sorted(model.vocabulary, key=model.vocabulary.get)
    with_vectors = [token for token in by_id if is_latin(token)]
    without_vectors = [token for token in by_id if not is_latin(token) and can_split_a_mixed_word(token)]
    vectors = reduce_dimensions(weigh_by_length(model.embeddings[[model.vocabulary[token] for token in with_vectors]]), dimensions)
    class_ranges, replacements = build_unicode_tables(model.tokenizer)

    return pack_model(with_vectors + without_vectors, vectors, class_ranges, replacements)


def write_atomically(path, content):
    folder = os.path.dirname(os.path.abspath(path))
    os.makedirs(folder, exist_ok=True)

    with tempfile.NamedTemporaryFile(dir=folder, delete=False) as temporary_file:
        temporary_file.write(content)

    os.chmod(temporary_file.name, 0o644)
    os.replace(temporary_file.name, path)


def main():
    parser = argparse.ArgumentParser(description="Build the model file of etch meaning search.")
    parser.add_argument("--output", required=True)
    parser.add_argument("--dimensions", type=int, default=VECTOR_DIMENSIONS)
    arguments = parser.parse_args()

    content = build_model(arguments.dimensions)
    write_atomically(arguments.output, content)

    print(f"{hashlib.sha256(content).hexdigest()}  {arguments.output}")


if __name__ == "__main__":
    sys.exit(main())

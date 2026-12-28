import json

from huggingface_hub import hf_hub_download
from safetensors.numpy import load_file
from tokenizers import Tokenizer

REPOSITORY = "minishlab/blink-multilingual-64M"
REVISION = "6107aafa513a61d25f7604a2f392f1c0caeca0c9"
LAST_LATIN_CODEPOINT = 0x24F
CONTINUATION = "##"


class PinnedModel:
    def __init__(self):
        configuration_path = download("tokenizer.json")
        with open(configuration_path, encoding="utf-8") as configuration_file:
            configuration = json.load(configuration_file)

        self.tokenizer = Tokenizer.from_file(configuration_path)
        self.vocabulary = configuration["model"]["vocab"]
        self.embeddings = load_file(download("model.safetensors"))["embeddings"]


def download(file_name):
    return hf_hub_download(REPOSITORY, file_name, revision=REVISION)


def is_latin(token):
    return all(ord(character) <= LAST_LATIN_CODEPOINT for character in token)


def can_split_a_mixed_word(token):
    body = token.removeprefix(CONTINUATION)

    return len(body) == 1 or any(is_latin(character) for character in body)

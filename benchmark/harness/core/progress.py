import glob
import hashlib
import os

from core.payloads import DATASET_FOLDER, read_json


def inputs_fingerprint():
    digest = hashlib.sha256()
    for path in sorted(glob.glob(os.path.join(DATASET_FOLDER, "**", "*.json*"), recursive=True)):
        with open(path, "rb") as dataset_file:
            digest.update(dataset_file.read())
    return digest.hexdigest()[:12]


def read_saved_results(folder):
    return {os.path.basename(path)[:-5]: read_json(path) for path in glob.glob(os.path.join(folder, "tools", "*.json"))}


def is_finished(result, is_dry_run, etch_commit):
    same_run = result.get("inputs") == inputs_fingerprint() and result.get("dry_run") == is_dry_run
    same_binary = result.get("id") not in ("etch", "etch_words") or result.get("version", "").endswith(etch_commit)
    return bool(result.get("complete")) and same_run and same_binary

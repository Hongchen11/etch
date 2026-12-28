import hashlib
import struct

import numpy as np

MAGIC = b"ETCHMEAN"
FORMAT_VERSION = 2
HEADER_BYTES = 64
REPLACEMENT_BYTES = 7
VECTOR_ALIGNMENT = 16
FNV_OFFSET = 0x811C9DC5
FNV_PRIME = 0x01000193
LARGEST_FOUR_BIT = 7
FOUR_BIT_OFFSET = 8


def pack_model(tokens, vectors, class_ranges, replacements):
    encoded_tokens = [token.encode("utf-8") for token in tokens]
    slots = build_slots(encoded_tokens)
    offsets = np.cumsum([0] + [len(token) for token in encoded_tokens], dtype="<u4")
    scales, packed = quantize_rows(vectors)

    sections = [pack_ranges(class_ranges), pack_replacements(replacements), slots.tobytes(), offsets.tobytes(), b"".join(encoded_tokens)]
    body = b"".join(sections)
    body += bytes(-(HEADER_BYTES + len(body)) % VECTOR_ALIGNMENT)
    body += scales.tobytes() + packed.tobytes()

    counts = (FORMAT_VERSION, vectors.shape[1], len(tokens), len(vectors), len(slots), max(map(len, encoded_tokens)), len(class_ranges), len(replacements))
    header = MAGIC + struct.pack("<8I2Q", *counts, int(offsets[-1]), HEADER_BYTES + len(body))

    return header + hashlib.sha256(body).digest()[:8] + body


def pack_ranges(class_ranges):
    return b"".join(struct.pack("<3I", *class_range) for class_range in class_ranges)


def pack_replacements(replacements):
    return b"".join(struct.pack(f"<IB{REPLACEMENT_BYTES}s", codepoint, len(text), text) for codepoint, text in replacements)


def build_slots(encoded_tokens):
    slot_count = 1 << (2 * len(encoded_tokens)).bit_length()
    slots = np.zeros(slot_count, dtype="<u4")

    for position, token in enumerate(encoded_tokens):
        slot = hash_token(token) & (slot_count - 1)
        while slots[slot]:
            slot = (slot + 1) & (slot_count - 1)
        slots[slot] = position + 1

    return slots


def hash_token(token):
    digest = FNV_OFFSET
    for byte in token:
        digest = ((digest ^ byte) * FNV_PRIME) & 0xFFFFFFFF

    return digest


def quantize_rows(vectors):
    scales = np.abs(vectors).max(axis=1) / LARGEST_FOUR_BIT
    scales[scales == 0] = 1
    levels = np.clip(np.round(vectors / scales[:, None]), -LARGEST_FOUR_BIT, LARGEST_FOUR_BIT).astype(np.int16)
    nibbles = (levels + FOUR_BIT_OFFSET).astype(np.uint8)
    packed = nibbles[:, 0::2] | (nibbles[:, 1::2] << 4)

    return scales.astype("<f4"), packed.astype(np.uint8)

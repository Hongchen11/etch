import os


def proportional_set_kilobytes(process_id):
    try:
        with open(f"/proc/{process_id}/smaps_rollup") as rollup:
            return next((int(line.split()[1]) for line in rollup if line.startswith("Pss:")), 0)
    except OSError:
        return 0


def resident_megabytes(process_ids):
    return round(sum(proportional_set_kilobytes(process_id) for process_id in process_ids) / 1024, 1)


def describe_process(process_id):
    try:
        with open(f"/proc/{process_id}/cmdline", "rb") as command_line:
            words = command_line.read().decode(errors="replace").split("\0")
    except OSError:
        return None
    name = " ".join(os.path.basename(word) for word in words[:4] if word)[:80]
    return {"command": name, "megabytes": resident_megabytes([process_id])}


def size_in_bytes(paths):
    seen, total = set(), 0
    for path in paths:
        for entry in walk_entries(path):
            status = os.lstat(entry)
            if (status.st_dev, status.st_ino) not in seen:
                seen.add((status.st_dev, status.st_ino))
                total += status.st_blocks * 512
    return total


def walk_entries(path):
    if not os.path.lexists(path):
        return
    yield path
    for folder, folders, files in os.walk(path):
        for name in folders + files:
            yield os.path.join(folder, name)

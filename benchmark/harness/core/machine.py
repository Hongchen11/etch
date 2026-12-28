import os
import platform
import re
import time

WHOLE_DISK = re.compile(r"^(sd[a-z]+|vd[a-z]+|nvme\d+n\d+)$")
SECTOR_BYTES = 512


def describe_machine():
    with open("/proc/cpuinfo") as cpu_information:
        processor = next(line.split(":", 1)[1].strip() for line in cpu_information if line.startswith("model name"))
    with open("/proc/meminfo") as memory_information:
        gigabytes = round(int(memory_information.readline().split()[1]) / 1024 / 1024)
    release = platform.freedesktop_os_release().get("PRETTY_NAME", platform.system())
    return {"processor": processor, "threads": os.cpu_count(), "memory_gigabytes": gigabytes, "system": release, "kernel": platform.release()}


def disk_bytes():
    read, written = 0, 0
    with open("/proc/diskstats") as statistics_file:
        for fields in map(str.split, statistics_file):
            if WHOLE_DISK.match(fields[2]):
                read += int(fields[5]) * SECTOR_BYTES
                written += int(fields[9]) * SECTOR_BYTES
    return read, written


class ActivityRecorder:
    def __init__(self):
        self.samples = []
        self.previous = (time.monotonic(), *disk_bytes())

    def sample(self):
        now, read, written = time.monotonic(), *disk_bytes()
        seconds = max(now - self.previous[0], 0.001)
        self.samples.append({"load": os.getloadavg()[0], "read_mb_per_s": (read - self.previous[1]) / seconds / 1e6, "written_mb_per_s": (written - self.previous[2]) / seconds / 1e6})
        self.previous = (now, read, written)

    def summarize(self):
        def middle(key):
            values = sorted(sample[key] for sample in self.samples)
            return {"median": round(values[len(values) // 2], 2), "highest": round(values[-1], 2)}

        return {key: middle(key) for key in ("load", "read_mb_per_s", "written_mb_per_s")}


def wait_for_quiet(highest_load, patience_in_seconds):
    deadline = time.monotonic() + patience_in_seconds
    while os.getloadavg()[0] > highest_load:
        if time.monotonic() > deadline:
            return False
        time.sleep(15)
    return True

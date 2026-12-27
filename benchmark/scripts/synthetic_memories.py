import random
import sqlite3
import subprocess

SUBJECTS = ("queue", "checkout", "cart", "webhook", "migration", "cookie", "payment", "email", "stock", "search", "pagination", "seed", "schema", "worker", "session", "cache", "invoice", "coupon", "shipping", "refund")
ACTIONS = ("uses", "moved to", "fails on", "is validated by", "lives in", "retries with", "depends on", "is configured in")
TARGETS = ("postgres", "drizzle", "stripe", "vitest", "express", "nextjs", "pnpm", "resend", "pgboss", "zod", "turbo", "railway")


def build_memory(index, chooser):
    subject, action, target = chooser.choice(SUBJECTS), chooser.choice(ACTIONS), chooser.choice(TARGETS)
    title = f"the {subject} {action} {target} ({index})"
    body = " ".join(f"{chooser.choice(SUBJECTS)} {chooser.choice(ACTIONS)} {chooser.choice(TARGETS)}." for _ in range(12))
    return title, f"{title}\n{body}\nfiles: apps/api/src/{subject}/{target}.ts"


def fill_store(etch_binary, database, project, count, environment, project_count=1):
    subprocess.run([etch_binary, "save", "--database", database, "--project", project, "seed memory", "creates the schema"], env=environment, check=True, stdout=subprocess.DEVNULL)
    chooser = random.Random(7)
    connection = sqlite3.connect(database)
    rows = []
    for index in range(count - 1):
        title, body = build_memory(index, chooser)
        owner = project if index % project_count == 0 else f"{project}-{index % project_count}"
        rows.append((owner, "decision", title, body, f"session-{index % 400}", "claude-code", 1_700_000_000 + index, index % 7 == 0))
    connection.executemany("INSERT INTO memories (project, kind, title, body, session_id, agent, created_at, use_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", rows)
    connection.commit()
    connection.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    connection.close()

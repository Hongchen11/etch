import json
import pathlib
import shutil
import sqlite3
import tempfile

FIXTURES = pathlib.Path(__file__).resolve().parent.parent / "fixtures"

CLAUDE_MEM_SCHEMA = """
CREATE TABLE sdk_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, content_session_id TEXT NOT NULL, memory_session_id TEXT UNIQUE,
  project TEXT NOT NULL, platform_source TEXT NOT NULL DEFAULT 'claude', user_prompt TEXT,
  started_at TEXT NOT NULL, started_at_epoch INTEGER NOT NULL, completed_at TEXT, completed_at_epoch INTEGER,
  status TEXT CHECK(status IN ('active', 'completed', 'failed')) NOT NULL DEFAULT 'active', cwd TEXT, project_key_source TEXT);
CREATE TABLE observations (
  id INTEGER PRIMARY KEY AUTOINCREMENT, memory_session_id TEXT NOT NULL, project TEXT NOT NULL, text TEXT,
  type TEXT NOT NULL, title TEXT, subtitle TEXT, facts TEXT, narrative TEXT, concepts TEXT, files_read TEXT,
  files_modified TEXT, prompt_number INTEGER, discovery_tokens INTEGER DEFAULT 0, created_at TEXT NOT NULL,
  created_at_epoch INTEGER NOT NULL, merged_into_project TEXT, branch TEXT, commit_sha TEXT,
  FOREIGN KEY(memory_session_id) REFERENCES sdk_sessions(memory_session_id) ON DELETE CASCADE ON UPDATE CASCADE);
CREATE TABLE session_summaries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, memory_session_id TEXT NOT NULL, project TEXT NOT NULL, request TEXT,
  investigated TEXT, learned TEXT, completed TEXT, next_steps TEXT, files_read TEXT, files_edited TEXT,
  notes TEXT, prompt_number INTEGER, discovery_tokens INTEGER DEFAULT 0, created_at TEXT NOT NULL,
  created_at_epoch INTEGER NOT NULL, merged_into_project TEXT, branch TEXT, commit_sha TEXT,
  FOREIGN KEY(memory_session_id) REFERENCES sdk_sessions(memory_session_id) ON DELETE CASCADE ON UPDATE CASCADE);
CREATE VIRTUAL TABLE observations_fts USING fts5(title, narrative, content='observations', content_rowid='id');
CREATE TRIGGER observations_ai AFTER INSERT ON observations BEGIN
  INSERT INTO observations_fts(rowid, title, narrative) VALUES (new.id, new.title, new.narrative); END;
"""

ENGRAM_SCHEMA = """
CREATE TABLE sessions (
  id TEXT PRIMARY KEY, project TEXT NOT NULL, ownership_mode TEXT, directory TEXT NOT NULL,
  started_at TEXT NOT NULL DEFAULT (datetime('now')), ended_at TEXT, summary TEXT,
  runtime_lease_expires_at TEXT, local_creation_project TEXT);
CREATE TABLE observations (
  id INTEGER PRIMARY KEY AUTOINCREMENT, sync_id TEXT, session_id TEXT NOT NULL, type TEXT NOT NULL,
  title TEXT NOT NULL, content TEXT NOT NULL, tool_name TEXT, project TEXT, scope TEXT NOT NULL DEFAULT 'project',
  topic_key TEXT, normalized_hash TEXT, revision_count INTEGER NOT NULL DEFAULT 1,
  duplicate_count INTEGER NOT NULL DEFAULT 1, last_seen_at TEXT, pinned BOOLEAN NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  deleted_at TEXT, review_after TEXT, superseded_by_sync_id TEXT, expires_at TEXT, embedding BLOB,
  embedding_model TEXT, embedding_created_at TEXT, org TEXT, FOREIGN KEY (session_id) REFERENCES sessions(id));
CREATE TABLE memory_relations (
  id INTEGER PRIMARY KEY AUTOINCREMENT, sync_id TEXT NOT NULL UNIQUE, source_id TEXT, target_id TEXT,
  relation TEXT NOT NULL DEFAULT 'pending', reason TEXT, evidence TEXT, confidence REAL,
  judgment_status TEXT NOT NULL DEFAULT 'pending', marked_by_actor TEXT, marked_by_kind TEXT,
  marked_by_model TEXT, session_id TEXT, superseded_at TEXT, superseded_by_relation_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE VIRTUAL TABLE observations_fts USING fts5(title, content, content='observations', content_rowid='id');
CREATE TRIGGER obs_fts_insert AFTER INSERT ON observations WHEN new.deleted_at IS NULL BEGIN
  INSERT INTO observations_fts(rowid, title, content) VALUES (new.id, new.title, new.content); END;
"""


def insert(database, table, **values):
    columns = ", ".join(values)
    marks = ", ".join("?" for _ in values)
    database.execute(f"INSERT INTO {table} ({columns}) VALUES ({marks})", list(values.values()))


def add_claude_session(database, identifier, project, cwd, platform):
    insert(database, "sdk_sessions", content_session_id=identifier, memory_session_id=identifier, project=project,
           cwd=cwd, platform_source=platform, started_at="2026-03-01T10:00:00Z", started_at_epoch=1772359200000)


def add_claude_observation(database, session, project, kind, title, narrative, day, files=()):
    insert(database, "observations", memory_session_id=session, project=project, type=kind, title=title,
           narrative=narrative, facts=json.dumps(["prices are stored in cents"]), files_modified=json.dumps(list(files)),
           created_at=f"2026-03-{day:02d}T10:00:00Z", created_at_epoch=(1772359200 + day * 86400) * 1000)


def fill_claude_mem(database):
    add_claude_session(database, "s1", "shop", "/code/shop", "claude")
    add_claude_session(database, "s2", "blog", None, "codex")
    add_claude_observation(database, "s1", "shop", "bugfix", "Fix rounding of totals", "Round after tax.", 1, ["src/total.ts"])
    add_claude_observation(database, "s1", "shop", "decision", "Keep prices in cents", "API_KEY=sk-ant-api03-abcdefghijklmnop1234567890", 2)
    add_claude_observation(database, "s1", "shop", "sensitive", "Customer list", "private", 3)
    database.commit()


def add_to_claude_mem_log(database):
    add_claude_observation(database, "s2", "blog", "feature", "Add a feed", "The blog has a feed.", 4)
    insert(database, "session_summaries", memory_session_id="s1", project="shop", request="Add a cart",
           completed="The cart works.", learned="Totals are cached.", next_steps="Checkout.",
           created_at="2026-03-05T10:00:00Z", created_at_epoch=1772791200000)


def add_engram_observation(database, sync_id, kind, title, content, **extra):
    insert(database, "observations", sync_id=sync_id, session_id="e1", type=kind, title=title, content=content,
           project="shop", created_at="2026-04-02 12:30:00", **extra)


def fill_engram(database):
    insert(database, "sessions", id="e1", project="shop", directory="/code/shop")
    add_engram_observation(database, "obs-1", "preference", "Answer in Spanish", "Siempre en español.", topic_key="style/language")
    add_engram_observation(database, "obs-2", "architecture", "One SQLite file", "No server.")
    add_engram_observation(database, "obs-3", "bugfix", "Deleted note", "gone", deleted_at="2026-04-03 10:00:00")
    add_engram_observation(database, "obs-4", "decision", "Old payment provider", "was Stripe")
    add_engram_observation(database, "obs-5", "decision", "Replaced note", "old", superseded_by_sync_id="obs-2")
    insert(database, "memory_relations", sync_id="rel-1", source_id="obs-2", target_id="obs-4",
           relation="supersedes", judgment_status="judged")


def build(name, schema, fill, add_to_log=None):
    with tempfile.TemporaryDirectory() as folder:
        source = pathlib.Path(folder) / name
        database = sqlite3.connect(source)
        database.execute("PRAGMA journal_mode=WAL")
        database.executescript(schema)
        fill(database)
        database.commit()
        database.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        if add_to_log:
            add_to_log(database)
            database.commit()
            shutil.copy(f"{source}-wal", FIXTURES / f"{name}-wal")
            shutil.copy(source, FIXTURES / name)
            database.close()
        else:
            database.close()
            shutil.copy(source, FIXTURES / name)


build("claude-mem.db", CLAUDE_MEM_SCHEMA, fill_claude_mem, add_to_claude_mem_log)
build("engram.db", ENGRAM_SCHEMA, fill_engram)

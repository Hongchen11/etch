import os
import re
import subprocess

from phases.scoring import content_words
from tools.adapter import Adapter, Session


class Tool(Adapter):
    label = "grep over a notes file"
    capture = "the agent appends lines to a file"
    notes = ["The floor every memory tool should beat: one file per project, searched with grep, edited in place."]

    def install(self, sandbox):
        pass

    def version(self, sandbox):
        return subprocess.run(["grep", "--version"], capture_output=True, text=True).stdout.split("\n")[0]

    def session(self, sandbox, project):
        return NotesSession(self, sandbox, project)


class NotesSession(Session):
    def notes_file(self):
        return os.path.join(self.folder, "NOTES.md")

    def save(self, title, body, kind="decision", topic=None):
        with open(self.notes_file(), "a") as notes:
            notes.write(f"- {title}: {' '.join(body.split())}\n")

    def change(self, identifier, pair):
        with open(self.notes_file()) as notes:
            lines = notes.readlines()
        with open(self.notes_file(), "w") as notes:
            notes.writelines(line for line in lines if not line.startswith(f"- {pair['old_title']}:"))
        self.save(pair["new_title"], pair["new_body"])

    def search(self, query, limit=5):
        words = content_words(query)
        if not words or not os.path.exists(self.notes_file()):
            return []
        pattern = "|".join(map(re.escape, words))
        found = subprocess.run(["grep", "-iE", pattern, self.notes_file()], capture_output=True, text=True).stdout.splitlines()
        return sorted(found, key=lambda line: -sum(word in line.lower() for word in words))[:limit]

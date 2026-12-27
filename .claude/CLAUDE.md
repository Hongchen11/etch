@../.agents/AGENTS.md
@../.agents/MEMORY.md

# Claude Code notes

- Rules in `.claude/rules/`, skills in `.claude/skills/` and subagents in `.claude/agents/` are symlinks into `.agents/`. Edit the files in `.agents/`, never the symlinks.
- Before reporting a change as done, run the `reviewer` subagent on the diff.
- Before finishing, add what the next agent needs to `.agents/MEMORY.md`.

@../documentation/code.md
@../documentation/workflow.md

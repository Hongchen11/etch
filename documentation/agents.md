# Agents

What each agent sends to Etch, where its configuration lives and what a hook must print. Read on 2026-12-27 from the official documentation and, where it was silent, from the source. Nothing here was recorded from a real session.

Every hook runs `etch hook <event> --agent <name>` with the event JSON on stdin. `<name>` is `claude-code`, `codex`, `cursor`, `gemini` or `opencode`. Exit code 0 always: exit code 2 blocks the action in every agent.

## What parses to what

| Agent | session-start | prompt | command and file-change | answer | session-end |
|---|---|---|---|---|---|
| Claude Code | `SessionStart` | `UserPromptSubmit` | `PostToolUse`, `PostToolUseFailure` | `Stop` | `SessionEnd` |
| Codex | `SessionStart` | `UserPromptSubmit` | `PostToolUse` | `Stop` | `SessionEnd` |
| Cursor | `sessionStart` | `beforeSubmitPrompt` | `postToolUse`, `postToolUseFailure`, `afterFileEdit` | `afterAgentResponse` | `sessionEnd` |
| Gemini CLI | `SessionStart` | `BeforeAgent` | `AfterTool` | `AfterAgent` | `SessionEnd` |
| opencode | `session.created` | `prompt` | `execute.after` | `session.execution.succeeded` | none |

## Claude Code

Sources: [hooks](https://code.claude.com/docs/en/hooks), [MCP](https://code.claude.com/docs/en/mcp).

- **Events:** `SessionStart`, `UserPromptSubmit`, `PostToolUse`, `PostToolUseFailure`, `Stop`, `SessionEnd`.
- **Fields read:** `session_id`, `cwd`, `prompt`, `last_assistant_message`, `error`, `tool_name`, `tool_input.command`, `tool_input.file_path`, `tool_input.notebook_path`, `tool_response.stdout`, `.stderr`, `.is_error`, `.exit_code`.
- **Tools:** `Bash` is a command; `Edit`, `Write`, `MultiEdit`, `NotebookEdit` change files.
- **Hooks file:** `~/.claude/settings.json` (user), `.claude/settings.json` (project).

```json
{
  "hooks": {
    "PostToolUse": [{ "matcher": "*", "hooks": [{ "type": "command", "command": "etch hook PostToolUse --agent claude-code" }] }]
  }
}
```

- **MCP:** user `~/.claude.json`, project `.mcp.json`: `{ "mcpServers": { "etch": { "command": "etch", "args": ["mcp"] } } }`.
- **Stdout:** plain text from `SessionStart` is added to the context. Print nothing on the others.

## Codex

Sources: [hooks](https://learn.chatgpt.com/docs/hooks), [MCP](https://learn.chatgpt.com/docs/extend/mcp), [exec_command source](https://github.com/openai/codex/tree/main/codex-rs/core/src/tools/handlers).

- **Events:** `SessionStart`, `UserPromptSubmit`, `PostToolUse`, `Stop`, `SessionEnd`. There is no failure event: `PostToolUse` also fires after a command exits non-zero.
- **Fields read:** `session_id`, `cwd`, `prompt`, `last_assistant_message`, `tool_name`, `tool_input.command`, `tool_response`.
- **Tools:** shell and unified exec report as `Bash`, with `tool_response` as the output text and no exit code, so a failure is found from error markers only. Edits report as `apply_patch`, with the patch in `tool_input.command`.
- **Hooks file:** `~/.codex/hooks.json` (`$CODEX_HOME/hooks.json`), `.codex/hooks.json` (trusted projects). Same shape as Claude Code, `timeout` in seconds. `[hooks]` in `config.toml` also works; use one of the two.
- **Trust:** new or changed hooks are skipped until the user approves them with `/hooks`. `etch init` must say so.
- **MCP:** `~/.codex/config.toml`, project `.codex/config.toml` (trusted):

```toml
[mcp_servers.etch]
command = "etch"
args = ["mcp"]
```

- **Stdout:** `SessionStart` plain text is added as developer context. `Stop` rejects plain text: print nothing, or `{}`. Print nothing elsewhere.

## Cursor

Sources: [hooks](https://cursor.com/docs/agent/hooks), [MCP](https://cursor.com/docs/context/mcp) (both redirect to docs.grok.com).

- **Events:** `sessionStart`, `beforeSubmitPrompt`, `postToolUse`, `postToolUseFailure`, `afterFileEdit`, `afterAgentResponse`, `sessionEnd`. `stop` carries no text and is not needed.
- **Fields read:** `conversation_id`, `session_id`, `cwd`, `workspace_roots`, `prompt`, `text`, `tool_name`, `tool_input.command`, `tool_output` (a JSON string with `exitCode`, `stdout`, `stderr`), `error_message`, `file_path`.
- **Tools:** `Shell` is a command. Files come from `afterFileEdit`, so register the tool hooks with `"matcher": "Shell"`.
- **Hooks file:** `~/.cursor/hooks.json` (user, runs from `~/.cursor/`), `.cursor/hooks.json` (project):

```json
{
  "version": 1,
  "hooks": {
    "postToolUse": [{ "command": "etch hook postToolUse --agent cursor", "matcher": "Shell" }]
  }
}
```

- **MCP:** `~/.cursor/mcp.json`, `.cursor/mcp.json`: `{ "mcpServers": { "etch": { "command": "etch", "args": ["mcp"] } } }`.
- **Stdout:** JSON. `sessionStart` takes `{"additional_context": "..."}`. `beforeSubmitPrompt` takes `{"continue": true}`. Print `{}` elsewhere.

## Gemini CLI

Sources: [hooks](https://geminicli.com/docs/hooks/reference/), [MCP](https://geminicli.com/docs/tools/mcp-server/), [configuration](https://geminicli.com/docs/reference/configuration/), [shell tool source](https://github.com/google-gemini/gemini-cli/blob/main/packages/core/src/tools/shell.ts).

- **Events:** `SessionStart`, `BeforeAgent`, `AfterTool`, `AfterAgent`, `SessionEnd`.
- **Fields read:** `session_id`, `cwd`, `prompt`, `prompt_response`, `tool_name`, `tool_input.command`, `tool_input.file_path`, `tool_response.llmContent`, `tool_response.error`.
- **Tools:** `run_shell_command` is a command, `write_file` and `replace` change files. A failed command has an `Exit Code: N` line in `llmContent`.
- **Hooks and MCP file:** both in `~/.gemini/settings.json` (user), `.gemini/settings.json` (project). `timeout` is in milliseconds.

```json
{
  "hooks": {
    "AfterTool": [{ "matcher": "run_shell_command|write_file|replace", "hooks": [{ "type": "command", "command": "etch hook AfterTool --agent gemini" }] }]
  },
  "mcpServers": { "etch": { "command": "etch", "args": ["mcp"] } }
}
```

- **Stdout:** only JSON, never plain text. `SessionStart` takes `{"hookSpecificOutput": {"additionalContext": "..."}}`. Print `{}` elsewhere.

## opencode

Sources: [plugins](https://opencode.ai/docs/plugins/), [server plugin API](https://opencode.ai/docs/build/plugins/server), [MCP](https://opencode.ai/docs/mcp-servers), [source](https://github.com/anomalyco/opencode). This is the V2 API (opencode 2.x).

opencode has no shell hooks. `applications/opencode/plugin/etch.ts` turns its plugin hooks into `etch hook <event> --agent opencode` calls.

- **Events sent:** `session.created` (on the first prompt of a session), `prompt`, `execute.after`, `session.execution.succeeded`.
- **Fields read:** `session_id`, `cwd`, `prompt`, `last_assistant_message`, `tool_name`, `tool_input.command`, `.path`, `.patchText`, `tool_response.content`, `tool_response.output.exitCode`, `error.message`.
- **Tools:** `shell` is a command; `edit`, `write` and `patch` change files.
- **Plugin file:** `~/.config/opencode/plugins/etch.ts` (user), `.opencode/plugins/etch.ts` (project). Files there load without configuration.
- **MCP:** `~/.config/opencode/opencode.json`, project `opencode.json`:

```json
{ "mcp": { "servers": { "etch": { "type": "local", "command": ["etch", "mcp"] } } } }
```

- **Stdout:** ignored by the plugin. opencode does not get memories at session start yet: that needs the plugin to add the output of `session.created` in a `ctx.session.hook("context", ...)` hook. The MCP tools work without it.

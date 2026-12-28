# Agents

What each agent gets from Etch, where its configuration lives and what a hook must print. Read on 2026-12-27 from the official documentation and, where it was silent, from the source.

## What works today

`etch init` connects every agent it finds. All of them read and write the same database, so a rule given to Claude Code is found by Codex in the same repository, and the other way round.

| Agent | Automatic capture | Search and save (MCP) | Checked with |
|---|---|---|---|
| Claude Code 2.1.352 | yes | yes | real sessions against a scripted model |
| Codex 0.180.0 | yes, after `/hooks` | yes | real sessions against a scripted model |
| Gemini CLI 0.74.1 | yes | yes | real sessions against a scripted model |
| opencode 2.6.4 | yes | yes | real sessions against a scripted model |
| Cursor (cursor-agent 2026.04.17) | written from the documentation, not run | yes, the CLI lists the three tools | a session needs a login |
| GitHub Copilot CLI 1.0.129 | no | yes | real session against a scripted model |
| Devin Desktop (Windsurf) | no | yes | documentation only |
| Zed | no | yes | documentation and source only |
| Amp | no | yes | `amp mcp add` writes the same entry, a session needs a login |

"Real sessions against a scripted model" means the agent binary ran with a temporary home and a local server in place of the model, so hooks, tool calls and MCP are the agent's own, and no account was used.

MCP only means nothing is recorded by itself: the agent finds memories and saves them when it calls the tools.

Every hook runs `etch hook <event> --agent <name>` with the event JSON on stdin. `<name>` is `claude-code`, `codex`, `cursor`, `gemini` or `opencode`. A client of `etch mcp` that names none of the supported agents is recorded as `unknown`. Exit code 0 always: exit code 2 blocks the action in every agent.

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
- **Stdout:** plain text from `SessionStart` is added to the context. `UserPromptSubmit` takes `{"hookSpecificOutput": {"hookEventName": "UserPromptSubmit", "additionalContext": "..."}}`, used only for the first prompt of a session when a close memory matches. Print nothing on the others.

## Codex

Sources: [hooks](https://learn.chatgpt.com/docs/hooks), [MCP](https://learn.chatgpt.com/docs/extend/mcp), [exec_command source](https://github.com/openai/codex/tree/main/codex-rs/core/src/tools/handlers).

- **Events:** `SessionStart`, `UserPromptSubmit`, `PostToolUse`, `Stop`, `SessionEnd`. There is no failure event: `PostToolUse` also fires after a command exits non-zero.
- **Fields read:** `session_id`, `cwd`, `prompt`, `last_assistant_message`, `tool_name`, `tool_input.command`, `tool_response`.
- **Tools:** shell and unified exec report as `Bash`, with `tool_response` as the output text and no exit code, so a failure is found from error markers only. Edits report as `apply_patch`, with the patch in `tool_input.command`.
- **Hooks file:** `~/.codex/hooks.json` (`$CODEX_HOME/hooks.json`), `.codex/hooks.json` (trusted projects). Same shape as Claude Code, `timeout` in seconds. `[hooks]` in `config.toml` also works; use one of the two.
- **Trust:** new or changed hooks are skipped until the user approves them with `/hooks`. `etch init` says so.
- **Tool calls:** with models that run code, shell and MCP calls happen inside an `exec` tool, and `PostToolUse` still fires for each command.
- **MCP:** `~/.codex/config.toml`, project `.codex/config.toml` (trusted):

```toml
[mcp_servers.etch]
command = "etch"
args = ["mcp"]
```

- **Stdout:** `SessionStart` plain text is added as developer context. `UserPromptSubmit` plain text is added too; Etch sends the same JSON as Claude Code, which Codex also accepts. `Stop` rejects plain text: print nothing, or `{}`. Print nothing elsewhere.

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

- **Stdout:** only JSON, never plain text. `SessionStart` takes `{"hookSpecificOutput": {"additionalContext": "..."}}`. `BeforeAgent` takes the same, with `hookEventName` set to `BeforeAgent`, and adds the text to that turn's prompt. Print `{}` elsewhere.
- **Context in the prompt:** Gemini puts that context inside `<hook_context>` at the start of the next `BeforeAgent` prompt. Etch removes it before storing the prompt.
- **Trust:** in a folder that is not trusted, Gemini CLI disables MCP servers, the user ones too.
- Gemini CLI says it has been succeeded by Antigravity CLI, which Etch does not set up.

## opencode

Sources: [plugins](https://opencode.ai/docs/plugins/), [server plugin API](https://opencode.ai/docs/build/plugins/server), [MCP](https://opencode.ai/docs/mcp-servers), [source](https://github.com/anomalyco/opencode). This is the V2 API (opencode 2.x).

opencode has no shell hooks. `packages/setup/plugin/opencode/plugin/etch.ts` turns its plugin hooks into `etch hook <event> --agent opencode` calls.

- **Events sent:** `session.created` (on the first prompt of a session), `prompt`, `execute.after`, `session.execution.succeeded`.
- **Fields read:** `session_id`, `cwd`, `prompt`, `last_assistant_message`, `tool_name`, `tool_input.command`, `.path`, `.patchText`, `tool_response.content`, `tool_response.output.exitCode`, `error.message`.
- **Tools:** `shell` is a command; `edit`, `write` and `patch` change files.
- **Plugin file:** `~/.config/opencode/plugins/etch.ts` (user), `.opencode/plugins/etch.ts` (project). Files there load without configuration.
- **MCP:** `~/.config/opencode/opencode.json`, project `opencode.json`:

```json
{ "mcp": { "servers": { "etch": { "type": "local", "command": ["etch", "mcp"] } } } }
```

- **Stdout:** plain text from `session.created`. The plugin keeps it and pushes it to `event.system` in a `ctx.session.hook("context", ...)` hook. Print nothing on the others.

## Agents with MCP only

These get `etch mcp` in their user configuration and no hooks. `etch init --project` skips them.

| Agent (`--agent`) | File | Entry |
|---|---|---|
| GitHub Copilot (`copilot`) | `~/.copilot/mcp-config.json`, moved by `COPILOT_HOME` | `mcpServers.etch`: `type: "local"`, `command`, `args`, `tools: ["*"]` |
| Devin Desktop, formerly Windsurf (`windsurf`) | `~/.config/devin/mcp_config.json` | `mcpServers.etch`: `command`, `args` |
| Zed (`zed`) | `~/.config/zed/settings.json` | `context_servers.etch`: `command`, `args` |
| Amp (`amp`) | `~/.config/amp/settings.json`, or `settings.jsonc` | `amp.mcpServers.etch`: `command`, `args` |

The Copilot file is read by Copilot CLI and by the Copilot agent of VS Code. The older Windsurf path `~/.codeium/windsurf/mcp_config.json` is not written, because the current documentation no longer names it.

Sources: [VS Code MCP configuration](https://code.visualstudio.com/docs/copilot/reference/mcp-configuration), [Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers), [Devin](https://docs.devin.ai/desktop/cascade/mcp), [Zed](https://zed.dev/docs/ai/mcp) and its [paths](https://github.com/zed-industries/zed/blob/main/crates/paths/src/paths.rs), [Amp](https://ampcode.com/docs/markdown/customize/mcp).

Cline is not set up: its documentation gives the file of the CLI only, not the one of the editor extension most people use.

## Adding an agent with MCP only

Add the name to `etch.memory.Agent`, then one arm to `agent_profile` in `packages/setup/agents/agent_profile.blood`. The compiler names the other places that match on the enum.

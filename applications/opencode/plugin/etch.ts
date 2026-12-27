import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const HOOK_TIMEOUT_IN_MILLISECONDS = 5000;

function findEtchBinary(): string {
  const installed = join(homedir(), ".etch", "bin", "etch");

  return process.env.ETCH_BINARY ?? (existsSync(installed) ? installed : "etch");
}

function runHook(eventName: string, payload: string): Promise<string> {
  return new Promise((resolve) => {
    let output = "";
    const child = spawn(findEtchBinary(), ["hook", eventName, "--agent", "opencode"], {
      stdio: ["pipe", "pipe", "ignore"],
      timeout: HOOK_TIMEOUT_IN_MILLISECONDS,
    });

    child.stdout.on("data", (chunk) => (output += chunk));
    child.on("error", () => resolve(""));
    child.on("close", () => resolve(output.trim()));
    child.stdin.on("error", () => resolve(""));
    child.stdin.end(payload);
  });
}

function createForwarder(directory: string) {
  let previous = Promise.resolve("");

  return (eventName: string, sessionId: string, fields: Record<string, unknown> = {}) => {
    previous = previous
      .then(() => runHook(eventName, JSON.stringify({ session_id: sessionId, cwd: directory, ...fields })))
      .catch(() => "");

    return previous;
  };
}

async function forwardAnswers(events: AsyncIterable<any>, answers: Map<string, string>, forward: ReturnType<typeof createForwarder>) {
  for await (const event of events) {
    const sessionId = event.data?.sessionID;
    if (!answers.has(sessionId)) continue;

    if (event.type === "session.text.ended") answers.set(sessionId, event.data.text);
    if (event.type === "session.execution.succeeded") forward(event.type, sessionId, { last_assistant_message: answers.get(sessionId) });
  }
}

export default {
  id: "etch",
  async setup(ctx: any) {
    const forward = createForwarder(ctx.location.directory);
    const answers = new Map<string, string>();
    const memories = new Map<string, Promise<string>>();
    const controller = new AbortController();

    await ctx.session.hook("prompt", (event: any) => {
      if (!answers.has(event.sessionID)) memories.set(event.sessionID, forward("session.created", event.sessionID));
      answers.set(event.sessionID, "");
      forward("prompt", event.sessionID, { prompt: event.prompt?.text });
    });

    await ctx.session.hook("context", async (event: any) => {
      const memory = await memories.get(event.sessionID);
      if (memory) event.system.push({ type: "text", text: memory });
    });

    await ctx.tool.hook("execute.after", (event: any) => {
      forward("execute.after", event.sessionID, {
        tool_name: event.tool,
        tool_input: event.input,
        tool_response: event.result,
        error: event.error,
      });
    });

    forwardAnswers(ctx.event.subscribe({ signal: controller.signal }), answers, forward).catch(() => {});

    return () => controller.abort();
  },
};

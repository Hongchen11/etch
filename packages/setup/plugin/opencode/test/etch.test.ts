import { afterAll, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import plugin from "../plugin/etch";

const folder = mkdtempSync(join(tmpdir(), "etch-opencode-"));
const log = join(folder, "calls.log");
const fakeBinary = join(folder, "etch");

writeFileSync(fakeBinary, `#!/bin/sh\nprintf '%s ' "$@" >> '${log}'\ncat >> '${log}'\necho >> '${log}'\necho 'Etch memory of this project:'\n`);
chmodSync(fakeBinary, 0o755);

afterAll(() => rmSync(folder, { recursive: true, force: true }));

async function loadPlugin(events: unknown[]) {
  const hooks: Record<string, (event: unknown) => unknown> = {};
  const hook = async (name: string, callback: (event: unknown) => unknown) => {
    hooks[name] = callback;
  };
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));

  async function* stream() {
    await released;
    yield* events;
  }

  await plugin.setup({ location: { directory: "/code/shop" }, session: { hook }, tool: { hook }, event: { subscribe: stream } });

  return { hooks, release };
}

async function readCalls(count: number) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const lines = existsSync(log) ? readFileSync(log, "utf8").split("\n").slice(0, -1) : [];
    if (lines.length >= count) return lines;

    await Bun.sleep(10);
  }

  throw new Error("the fake etch was not called");
}

test("forwards a turn to etch hook in order", async () => {
  process.env.ETCH_BINARY = fakeBinary;
  const { hooks, release } = await loadPlugin([
    { type: "session.text.ended", data: { sessionID: "ses_1", text: "Done." } },
    { type: "session.execution.succeeded", data: { sessionID: "ses_1" } },
    { type: "session.execution.succeeded", data: { sessionID: "ses_elsewhere" } },
  ]);

  hooks["prompt"]({ sessionID: "ses_1", prompt: { text: "Add a cart" } });
  hooks["execute.after"]({ sessionID: "ses_1", tool: "shell", input: { command: "ls" }, result: { content: "a" } });
  release();
  const calls = await readCalls(4);

  expect(calls.map((call) => call.split(" ")[1])).toEqual(["session.created", "prompt", "execute.after", "session.execution.succeeded"]);
  expect(calls[1]).toContain('--agent opencode {"session_id":"ses_1","cwd":"/code/shop","prompt":"Add a cart"}');
  expect(calls[3]).toContain('"last_assistant_message":"Done."');
});

test("adds the session index to the system prompt", async () => {
  process.env.ETCH_BINARY = fakeBinary;
  const { hooks } = await loadPlugin([]);
  const system: unknown[] = [];

  hooks["prompt"]({ sessionID: "ses_3", prompt: { text: "Hi" } });
  await hooks["context"]({ sessionID: "ses_3", system });

  expect(system).toEqual([{ type: "text", text: "Etch memory of this project:" }]);
});

test("stays silent when etch is missing", async () => {
  process.env.ETCH_BINARY = join(folder, "missing");
  const { hooks } = await loadPlugin([]);

  expect(() => hooks["prompt"]({ sessionID: "ses_2", prompt: { text: "Hi" } })).not.toThrow();
  await Bun.sleep(50);
});

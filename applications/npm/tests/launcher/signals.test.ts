import assert from "node:assert/strict";
import { test } from "node:test";
import { runBinary } from "../../src/process/run-binary.js";

test("signals are no longer forwarded once the binary has exited", async () => {
    const listenersBefore = process.listenerCount("SIGINT");

    await runBinary(process.execPath, ["-e", ""]);

    assert.equal(process.listenerCount("SIGINT"), listenersBefore);
});

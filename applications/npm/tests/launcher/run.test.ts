import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test } from "node:test";
import { freshHome, installedBinaryPath, readVersionFile, removeHomes } from "../support/fake-home.js";
import { RELEASE_PLATFORM, startFakeRelease, type FakeRelease } from "../support/fake-release.js";
import { PACKAGE_VERSION, runLauncher } from "../support/run-launcher.js";

let release: FakeRelease;

before(async () => {
    release = await startFakeRelease();
});

after(() => {
    release.stop();
    removeHomes();
});

test("first run downloads the binary, records its version and forwards arguments and output", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["search", "demo", "query"], release.goodUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, "args:search demo query\n");
    assert.ok(fs.statSync(installedBinaryPath(home)).mode & 0o100, "the installed binary is executable");
    assert.equal(readVersionFile(home), PACKAGE_VERSION);
});

test("the exit code of the binary becomes the exit code of the launcher", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["exit"], release.goodUrl);

    assert.equal(result.status, 7);
});

test("a signal that ends the binary also ends the launcher", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["signal"], release.goodUrl);

    assert.equal(result.signal, "SIGTERM");
});

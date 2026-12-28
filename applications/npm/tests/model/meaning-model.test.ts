import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test } from "node:test";
import { freshHome, installedBinaryPath, meaningModelFile, removeHomes, writeInstalled, OLD_BINARY } from "../support/fake-home.js";
import { FAKE_MODEL, MODEL_ASSET, RELEASE_PLATFORM, startFakeRelease, type FakeRelease } from "../support/fake-release.js";
import { runLauncher } from "../support/run-launcher.js";

let release: FakeRelease;

before(async () => {
    release = await startFakeRelease();
});

after(() => {
    release.stop();
    removeHomes();
});

test("init installs the meaning model and writes nothing to stdout but the binary output", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["init"], release.goodUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, "args:init\n");
    assert.deepEqual(fs.readFileSync(meaningModelFile(home)), FAKE_MODEL);
});

test("hook and mcp never fetch the meaning model", { skip: !RELEASE_PLATFORM }, async () => {
    for (const command of ["hook", "mcp"]) {
        const home = freshHome();

        writeInstalled(home, OLD_BINARY);

        const modelRequestsBefore = modelRequests();
        const result = await runLauncher(home, [command], release.goodUrl);

        assert.equal(result.stdout, "old\n");
        assert.equal(modelRequests(), modelRequestsBefore);
        assert.equal(fs.existsSync(meaningModelFile(home)), false);
    }
});

test("init with help or a bad option never fetches the meaning model", { skip: !RELEASE_PLATFORM }, async () => {
    for (const option of ["--help", "-h", "--bogus"]) {
        const home = freshHome();
        const modelRequestsBefore = modelRequests();

        await runLauncher(home, ["init", option], release.goodUrl);

        assert.equal(modelRequests(), modelRequestsBefore);
        assert.equal(fs.existsSync(meaningModelFile(home)), false);
    }
});

test("init keeps working by words when the model is missing from the release", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["init"], release.missingModelUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, "args:init\n");
    assert.match(result.stderr, /meaning model not installed.*works by words until etch init runs again/);
    assert.equal(fs.existsSync(meaningModelFile(home)), false);
    assert.ok(fs.existsSync(installedBinaryPath(home)));
});

test("init never installs a model with the wrong checksum", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["init"], release.corruptModelUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stderr, /checksum mismatch for etch-meaning.bin/);
    assert.equal(fs.existsSync(meaningModelFile(home)), false);
});

test("init skips the download when the installed model already has the right checksum", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();

    await runLauncher(home, ["init"], release.goodUrl);

    const modelRequestsBefore = modelRequests();
    const result = await runLauncher(home, ["init"], release.goodUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.equal(modelRequests(), modelRequestsBefore);
});

function modelRequests(): number {
    return release.requestedPaths().filter((requested) => requested.endsWith(`/${MODEL_ASSET}`)).length;
}

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { after, before, test } from "node:test";
import { freshHome, installedBinaryPath, meaningModelFile, removeHomes } from "../support/fake-home.js";
import { FAKE_MODEL, MODEL_ASSET, RELEASE_PLATFORM, startFakeRelease, type FakeRelease } from "../support/fake-release.js";
import { runInstaller } from "../support/run-installer.js";

let release: FakeRelease;

before(async () => {
    release = await startFakeRelease();
});

after(() => {
    release.stop();
    removeHomes();
});

test("a fresh install puts the binary and the meaning model in place", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runInstaller(home, release.goodUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(installedBinaryPath(home)));
    assert.deepEqual(fs.readFileSync(meaningModelFile(home)), FAKE_MODEL);
    assert.deepEqual(fs.readdirSync(path.dirname(meaningModelFile(home))), ["meaning.bin"]);
});

test("a second install keeps the installed model without downloading it again", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();

    await runInstaller(home, release.goodUrl);

    const modelRequestsBefore = modelRequests();
    const result = await runInstaller(home, release.goodUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.equal(modelRequests(), modelRequestsBefore);
    assert.deepEqual(fs.readFileSync(meaningModelFile(home)), FAKE_MODEL);
});

test("a release without the model in SHA256SUMS installs only the binary", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runInstaller(home, release.noModelUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(installedBinaryPath(home)));
    assert.equal(fs.existsSync(meaningModelFile(home)), false);
    assert.match(result.stdout, /works by words/);
});

test("a failed model download keeps the binary and says etch works by words", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runInstaller(home, release.missingModelUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(installedBinaryPath(home)));
    assert.equal(fs.existsSync(meaningModelFile(home)), false);
    assert.match(result.stderr, /meaning model not installed.*works by words until the installer runs again/);
});

test("a model with the wrong checksum is never installed", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runInstaller(home, release.corruptModelUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(installedBinaryPath(home)));
    assert.equal(fs.existsSync(meaningModelFile(home)), false);
    assert.match(result.stderr, /checksum mismatch for etch-meaning.bin/);
});

test("an interrupted model download is never installed", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runInstaller(home, release.interruptedModelUrl);

    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(installedBinaryPath(home)));
    assert.equal(fs.existsSync(meaningModelFile(home)), false);
    assert.match(result.stderr, /could not download etch-meaning.bin.*works by words/);
});

test("a wrong binary checksum still fails and installs nothing", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runInstaller(home, release.corruptUrl);

    assert.equal(result.status, 1);
    assert.match(result.stderr, /checksum mismatch for etch-/);
    assert.equal(fs.existsSync(meaningModelFile(home)), false);
});

function modelRequests(): number {
    return release.requestedPaths().filter((requested) => requested.endsWith(`/${MODEL_ASSET}`)).length;
}

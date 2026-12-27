import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test } from "node:test";
import { freshHome, installedBinaryPath, removeHomes } from "../support/fake-home.js";
import { RELEASE_PLATFORM, startFakeRelease, type FakeRelease } from "../support/fake-release.js";
import { runLauncher } from "../support/run-launcher.js";

let release: FakeRelease;

before(async () => {
    release = await startFakeRelease();
});

after(() => {
    release.stop();
    removeHomes();
});

test("a corrupted first download fails closed and installs nothing", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["hook"], release.corruptUrl);

    assert.equal(result.status, 1);
    assert.match(result.stderr, /checksum mismatch/);
    assert.equal(fs.existsSync(installedBinaryPath(home)), false);
});

test("a missing release reports the HTTP status", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["hook"], release.missingUrl);

    assert.equal(result.status, 1);
    assert.match(result.stderr, /answered 404/);
});

import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { freshHome, OLD_BINARY, readVersionFile, removeHomes, writeInstalled } from "../support/fake-home.js";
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

test("an installed binary without a version file runs and is never touched", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();

    writeInstalled(home, OLD_BINARY);

    const requestsBefore = release.requestCount();
    const result = await runLauncher(home, ["mcp"], release.goodUrl);

    assert.equal(result.stdout, "old\n");
    assert.equal(release.requestCount(), requestsBefore);
    assert.equal(readVersionFile(home), undefined);
});

test("an older binary recorded by a version file is replaced", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();

    writeInstalled(home, OLD_BINARY, "0.0.1");

    const requestsBefore = release.requestCount();
    const result = await runLauncher(home, ["hook"], release.goodUrl);

    assert.equal(result.stdout, "args:hook\n");
    assert.ok(release.requestCount() > requestsBefore);
    assert.equal(readVersionFile(home), PACKAGE_VERSION);
});

test("a newer binary recorded by a version file is never downgraded", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();

    writeInstalled(home, OLD_BINARY, "99.0.0");

    const requestsBefore = release.requestCount();
    const result = await runLauncher(home, ["hook"], release.goodUrl);

    assert.equal(result.stdout, "old\n");
    assert.equal(release.requestCount(), requestsBefore);
    assert.equal(readVersionFile(home), "99.0.0");
});

test("a failed upgrade keeps the old binary running", { skip: !RELEASE_PLATFORM }, async () => {
    const home = freshHome();

    writeInstalled(home, OLD_BINARY, "0.0.1");

    const result = await runLauncher(home, ["hook"], release.corruptUrl);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, "old\n");
    assert.match(result.stderr, /upgrade failed/);
    assert.equal(readVersionFile(home), "0.0.1");
});

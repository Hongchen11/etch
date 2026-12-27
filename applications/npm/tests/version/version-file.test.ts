import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { compareVersions } from "../../src/version/compare-versions.js";
import { readInstalledVersion, writeInstalledVersion } from "../../src/version/version-file.js";

test("a version file is read back as the version that was written", () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), "etch-version-"));
    const binaryPath = path.join(directory, "etch");

    writeInstalledVersion(binaryPath, "0.1.0");

    assert.equal(readInstalledVersion(binaryPath), "0.1.0");
    fs.rmSync(directory, { recursive: true, force: true });
});

test("no version is read when the binary has no version file", () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), "etch-version-"));

    assert.equal(readInstalledVersion(path.join(directory, "etch")), undefined);
    fs.rmSync(directory, { recursive: true, force: true });
});

test("versions compare by their numeric parts", () => {
    assert.ok(compareVersions("0.0.1", "0.1.0") < 0);
    assert.equal(compareVersions("1.0.0", "1.0.0"), 0);
    assert.ok(compareVersions("10.0.0", "9.9.9") > 0);
});

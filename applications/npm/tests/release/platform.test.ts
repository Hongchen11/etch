import assert from "node:assert/strict";
import { test } from "node:test";
import { releasePlatformFor, unsupportedPlatformMessage } from "../../src/release/platform.js";

test("native Windows is refused with a WSL hint", () => {
    assert.equal(releasePlatformFor("win32:x64"), undefined);
    assert.match(unsupportedPlatformMessage("win32:x64"), /^Etch does not run natively on Windows; run it inside WSL/);
});

test("other unsupported platforms name the supported list", () => {
    assert.equal(releasePlatformFor("freebsd:x64"), undefined);
    assert.match(unsupportedPlatformMessage("freebsd:x64"), /unsupported platform freebsd:x64; supported:/);
});

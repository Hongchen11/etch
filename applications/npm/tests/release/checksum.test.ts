import assert from "node:assert/strict";
import { test } from "node:test";
import { expectedChecksum, sha256Hex, verifyChecksum } from "../../src/release/checksum.js";

const SUMS = "aaa  etch-linux-x86_64.tar.gz\nbbb  etch-macos-arm64.tar.gz\n";

test("the expected checksum is read from the line that names the asset", () => {
    assert.equal(expectedChecksum(SUMS, "etch-macos-arm64.tar.gz"), "bbb");
});

test("no checksum is returned for an asset that is not listed", () => {
    assert.equal(expectedChecksum(SUMS, "etch-linux-arm64.tar.gz"), undefined);
});

test("an archive whose digest matches its entry passes verification", () => {
    const archive = Buffer.from("archive");

    verifyChecksum(archive, `${sha256Hex(archive)}  asset.tar.gz\n`, "asset.tar.gz");
});

test("an archive whose digest differs from its entry fails verification", () => {
    assert.throws(() => verifyChecksum(Buffer.from("archive"), `${"0".repeat(64)}  asset.tar.gz\n`, "asset.tar.gz"), /checksum mismatch/);
});

test("an archive with no entry in the sums file fails verification", () => {
    assert.throws(() => verifyChecksum(Buffer.from("archive"), SUMS, "etch-linux-arm64.tar.gz"), /has no entry/);
});

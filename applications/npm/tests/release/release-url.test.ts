import assert from "node:assert/strict";
import { test } from "node:test";
import { releaseAssetName, releaseBaseUrl } from "../../src/release/release-url.js";
import { releasePlatformFor } from "../../src/release/platform.js";

test("the download URL override is used without its trailing slash", () => {
    assert.equal(releaseBaseUrl({ ETCH_DOWNLOAD_URL: "http://localhost:8080/" }, "0.1.0"), "http://localhost:8080");
});

test("ETCH_VERSION replaces the package version in the release tag", () => {
    assert.equal(
        releaseBaseUrl({ ETCH_VERSION: "v0.0.9" }, "0.1.0"),
        "https://github.com/francogalfre/etch/releases/download/v0.0.9",
    );
});

test("the release tag defaults to the package version", () => {
    assert.equal(releaseBaseUrl({}, "0.1.0"), "https://github.com/francogalfre/etch/releases/download/v0.1.0");
});

test("the asset name carries the release platform", () => {
    assert.equal(releaseAssetName("linux-x86_64"), "etch-linux-x86_64.tar.gz");
});

test("supported hosts map to a release platform and others map to nothing", () => {
    assert.equal(releasePlatformFor("linux:x64"), "linux-x86_64");
    assert.equal(releasePlatformFor("win32:x64"), undefined);
});

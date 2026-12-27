"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { spawn, spawnSync } = require("node:child_process");

const LAUNCHER = path.join(__dirname, "..", "bin", "etch.js");
const PLATFORMS = { "linux:x64": "linux-x86_64", "linux:arm64": "linux-arm64", "darwin:arm64": "macos-arm64" };
const PLATFORM = PLATFORMS[`${process.platform}:${process.arch}`];
const ASSET = `etch-${PLATFORM}.tar.gz`;
const FAKE_BINARY = [
    "#!/bin/sh",
    'echo "args:$*"',
    'case "$1" in',
    "  exit) exit 7 ;;",
    "  signal) kill -TERM $$ ;;",
    "esac",
    "",
].join("\n");

const servedFiles = {};
let requestCount = 0;
let server;
let baseUrl;
let workRoot;

function makeArchive(directory) {
    const stage = path.join(directory, "stage");
    fs.mkdirSync(stage, { recursive: true });
    fs.writeFileSync(path.join(stage, "etch"), FAKE_BINARY, { mode: 0o755 });
    const archive = path.join(directory, ASSET);
    const result = spawnSync("tar", ["-czf", archive, "-C", stage, "etch"]);
    assert.equal(result.status, 0, "tar must build the fixture archive");
    return fs.readFileSync(archive);
}

function sumsFor(archive, digestOverride) {
    const digest = digestOverride || crypto.createHash("sha256").update(archive).digest("hex");
    return `${digest}  ${ASSET}\n`;
}

function freshHome() {
    return fs.mkdtempSync(path.join(workRoot, "home-"));
}

function runLauncher(home, args, extraEnvironment = {}) {
    return new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [LAUNCHER, ...args], {
            env: { PATH: process.env.PATH, HOME: home, ETCH_DOWNLOAD_URL: baseUrl, ...extraEnvironment },
        });
        let stdout = "";
        let stderr = "";
        child.stdout.on("data", (chunk) => (stdout += chunk));
        child.stderr.on("data", (chunk) => (stderr += chunk));
        child.on("error", reject);
        child.on("close", (status, signal) => resolve({ status, signal, stdout, stderr }));
    });
}

before(() => {
    workRoot = fs.mkdtempSync(path.join(os.tmpdir(), "etch-npm-test-"));
    const archive = makeArchive(workRoot);
    servedFiles["/good/SHA256SUMS.txt"] = Buffer.from(sumsFor(archive));
    servedFiles[`/good/${ASSET}`] = archive;
    servedFiles["/corrupt/SHA256SUMS.txt"] = Buffer.from(sumsFor(archive, "0".repeat(64)));
    servedFiles[`/corrupt/${ASSET}`] = archive;
    server = http.createServer((request, response) => {
        requestCount += 1;
        const body = servedFiles[request.url];
        response.writeHead(body ? 200 : 404);
        response.end(body);
    });
    return new Promise((resolve) => {
        server.listen(0, "127.0.0.1", () => {
            baseUrl = `http://127.0.0.1:${server.address().port}`;
            resolve();
        });
    });
});

after(() => {
    server.close();
    fs.rmSync(workRoot, { recursive: true, force: true });
});

test("first run downloads the binary and forwards arguments and output", { skip: !PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["search", "demo", "query"], { ETCH_DOWNLOAD_URL: `${baseUrl}/good` });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, "args:search demo query\n");
    const installed = path.join(home, ".etch", "bin", "etch");
    assert.ok(fs.statSync(installed).mode & 0o100, "the installed binary is executable");
});

test("the exit code of the binary becomes the exit code of the launcher", { skip: !PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["exit"], { ETCH_DOWNLOAD_URL: `${baseUrl}/good` });
    assert.equal(result.status, 7);
});

test("a signal that ends the binary also ends the launcher", { skip: !PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["signal"], { ETCH_DOWNLOAD_URL: `${baseUrl}/good` });
    assert.equal(result.signal, "SIGTERM");
});

test("an installed binary runs without another download", { skip: !PLATFORM }, async () => {
    const home = freshHome();
    await runLauncher(home, ["hook"], { ETCH_DOWNLOAD_URL: `${baseUrl}/good` });
    requestCount = 0;
    const result = await runLauncher(home, ["mcp"], { ETCH_DOWNLOAD_URL: `${baseUrl}/good` });
    assert.equal(result.stdout, "args:mcp\n");
    assert.equal(requestCount, 0);
});

test("a corrupted download fails closed and installs nothing", { skip: !PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["hook"], { ETCH_DOWNLOAD_URL: `${baseUrl}/corrupt` });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /checksum mismatch/);
    assert.equal(fs.existsSync(path.join(home, ".etch", "bin", "etch")), false);
});

test("a missing release reports the HTTP status", { skip: !PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["hook"], { ETCH_DOWNLOAD_URL: `${baseUrl}/missing` });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /answered 404/);
});

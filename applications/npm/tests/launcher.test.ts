import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { releasePlatformFor } from "../src/platform.js";

const LAUNCHER = fileURLToPath(new URL("../../../dist/main.js", import.meta.url));
const PACKAGE_VERSION: string = JSON.parse(fs.readFileSync(new URL("../../../package.json", import.meta.url), "utf8")).version;
const PLATFORM = releasePlatformFor(`${process.platform}:${process.arch}`);
const ASSET = `etch-${PLATFORM}.tar.gz`;
const FAKE_BINARY = ["#!/bin/sh", 'echo "args:$*"', 'case "$1" in', "  exit) exit 7 ;;", "  signal) kill -TERM $$ ;;", "esac", ""].join("\n");
const OLD_BINARY = "#!/bin/sh\necho old\n";

interface LauncherResult {
    status: number | null;
    signal: NodeJS.Signals | null;
    stdout: string;
    stderr: string;
}

const servedFiles: Record<string, Buffer> = {};
let requestCount = 0;
let server: http.Server;
let baseUrl = "";
let workRoot = "";

function makeArchive(directory: string): Buffer {
    const stage = path.join(directory, "stage");

    fs.mkdirSync(stage, { recursive: true });
    fs.writeFileSync(path.join(stage, "etch"), FAKE_BINARY, { mode: 0o755 });

    const archive = path.join(directory, ASSET);
    const result = spawnSync("tar", ["-czf", archive, "-C", stage, "etch"]);

    assert.equal(result.status, 0, "tar must build the fixture archive");

    return fs.readFileSync(archive);
}

function sumsFor(archive: Buffer, digestOverride?: string): string {
    const digest = digestOverride ?? crypto.createHash("sha256").update(archive).digest("hex");

    return `${digest}  ${ASSET}\n`;
}

function freshHome(): string {
    return fs.mkdtempSync(path.join(workRoot, "home-"));
}

function installedBinaryPath(home: string): string {
    return path.join(home, ".etch", "bin", "etch");
}

function writeInstalled(home: string, binary: string, installedVersion?: string): void {
    fs.mkdirSync(path.join(home, ".etch", "bin"), { recursive: true });
    fs.writeFileSync(installedBinaryPath(home), binary, { mode: 0o755 });

    if (installedVersion !== undefined) fs.writeFileSync(path.join(home, ".etch", "bin", "etch.version"), `${installedVersion}\n`);
}

function readVersionFile(home: string): string | undefined {
    const file = path.join(home, ".etch", "bin", "etch.version");

    return fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim() : undefined;
}

function runLauncher(home: string, args: string[], extraEnvironment: Record<string, string> = {}): Promise<LauncherResult> {
    return new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [LAUNCHER, ...args], {
            env: { PATH: process.env.PATH ?? "", HOME: home, ETCH_DOWNLOAD_URL: baseUrl, ...extraEnvironment },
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

        const body = servedFiles[request.url ?? ""];

        response.writeHead(body ? 200 : 404);
        response.end(body);
    });

    return new Promise<void>((resolve) => {
        server.listen(0, "127.0.0.1", () => {
            baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
            resolve();
        });
    });
});

after(() => {
    server.close();
    fs.rmSync(workRoot, { recursive: true, force: true });
});

test("first run downloads the binary, records its version and forwards arguments and output", { skip: !PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["search", "demo", "query"], { ETCH_DOWNLOAD_URL: `${baseUrl}/good` });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, "args:search demo query\n");
    assert.ok(fs.statSync(installedBinaryPath(home)).mode & 0o100, "the installed binary is executable");
    assert.equal(readVersionFile(home), PACKAGE_VERSION);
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

test("an installed binary without a version file runs and is never touched", { skip: !PLATFORM }, async () => {
    const home = freshHome();

    writeInstalled(home, OLD_BINARY);
    requestCount = 0;
    const result = await runLauncher(home, ["mcp"], { ETCH_DOWNLOAD_URL: `${baseUrl}/good` });

    assert.equal(result.stdout, "old\n");
    assert.equal(requestCount, 0);
    assert.equal(readVersionFile(home), undefined);
});

test("an older binary recorded by a version file is replaced", { skip: !PLATFORM }, async () => {
    const home = freshHome();

    writeInstalled(home, OLD_BINARY, "0.0.1");
    requestCount = 0;
    const result = await runLauncher(home, ["hook"], { ETCH_DOWNLOAD_URL: `${baseUrl}/good` });

    assert.equal(result.stdout, "args:hook\n");
    assert.ok(requestCount > 0);
    assert.equal(readVersionFile(home), PACKAGE_VERSION);
});

test("a newer binary recorded by a version file is never downgraded", { skip: !PLATFORM }, async () => {
    const home = freshHome();

    writeInstalled(home, OLD_BINARY, "99.0.0");
    requestCount = 0;
    const result = await runLauncher(home, ["hook"], { ETCH_DOWNLOAD_URL: `${baseUrl}/good` });

    assert.equal(result.stdout, "old\n");
    assert.equal(requestCount, 0);
    assert.equal(readVersionFile(home), "99.0.0");
});

test("a failed upgrade keeps the old binary running", { skip: !PLATFORM }, async () => {
    const home = freshHome();

    writeInstalled(home, OLD_BINARY, "0.0.1");
    const result = await runLauncher(home, ["hook"], { ETCH_DOWNLOAD_URL: `${baseUrl}/corrupt` });

    assert.equal(result.status, 0);
    assert.equal(result.stdout, "old\n");
    assert.match(result.stderr, /upgrade failed/);
    assert.equal(readVersionFile(home), "0.0.1");
});

test("a corrupted first download fails closed and installs nothing", { skip: !PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["hook"], { ETCH_DOWNLOAD_URL: `${baseUrl}/corrupt` });

    assert.equal(result.status, 1);
    assert.match(result.stderr, /checksum mismatch/);
    assert.equal(fs.existsSync(installedBinaryPath(home)), false);
});

test("a missing release reports the HTTP status", { skip: !PLATFORM }, async () => {
    const home = freshHome();
    const result = await runLauncher(home, ["hook"], { ETCH_DOWNLOAD_URL: `${baseUrl}/missing` });

    assert.equal(result.status, 1);
    assert.match(result.stderr, /answered 404/);
});

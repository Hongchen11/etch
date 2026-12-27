#!/usr/bin/env node
"use strict";

const { spawn, spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const os = require("node:os");
const path = require("node:path");

const packageJson = require("../package.json");

const RELEASES_URL = "https://github.com/francogalfre/etch/releases/download";
const MAXIMUM_REDIRECTS = 5;
const FORWARDED_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP", "SIGQUIT"];
const PLATFORMS = {
    "linux:x64": "linux-x86_64",
    "linux:arm64": "linux-arm64",
    "darwin:arm64": "macos-arm64",
};

function fail(message) {
    process.stderr.write(`etch: ${message}\n`);
    process.exit(1);
}

function detectPlatform() {
    const key = `${process.platform}:${process.arch}`;
    const platform = PLATFORMS[key];
    if (!platform) fail(`unsupported platform ${key}; supported: linux x64, linux arm64, macOS arm64`);
    return platform;
}

function releaseUrl() {
    if (process.env.ETCH_DOWNLOAD_URL) return process.env.ETCH_DOWNLOAD_URL.replace(/\/$/, "");
    return `${RELEASES_URL}/${process.env.ETCH_VERSION || `v${packageJson.version}`}`;
}

function fetchBuffer(url, redirectsLeft = MAXIMUM_REDIRECTS) {
    const client = url.startsWith("https:") ? https : http;
    return new Promise((resolve, reject) => {
        client
            .get(url, (response) => {
                const { statusCode, headers } = response;
                if (statusCode >= 300 && statusCode < 400 && headers.location) {
                    response.resume();
                    if (redirectsLeft === 0) return reject(new Error(`too many redirects from ${url}`));

                    const target = new URL(headers.location, url).href;
                    if (client === https && !target.startsWith("https:")) return reject(new Error(`insecure redirect from ${url}`));

                    return resolve(fetchBuffer(target, redirectsLeft - 1));
                }
                if (statusCode !== 200) {
                    response.resume();
                    return reject(new Error(`${url} answered ${statusCode}`));
                }
                const chunks = [];
                response.on("data", (chunk) => chunks.push(chunk));
                response.on("end", () => resolve(Buffer.concat(chunks)));
                response.on("error", reject);
            })
            .on("error", reject);
    });
}

function expectedChecksum(sumsText, asset) {
    const entry = sumsText
        .split("\n")
        .map((line) => line.trim().split(/\s+/))
        .find(([, name]) => name === asset);
    return entry ? entry[0] : undefined;
}

function extractBinary(archivePath, directory) {
    const result = spawnSync("tar", ["-xzf", archivePath, "-C", directory], { stdio: "inherit" });
    if (result.status !== 0) throw new Error(`could not extract ${path.basename(archivePath)}`);
    if (!fs.existsSync(path.join(directory, "etch"))) throw new Error("the archive has no etch binary");
    return path.join(directory, "etch");
}

function stageBinary(source, binaryPath) {
    fs.mkdirSync(path.dirname(binaryPath), { recursive: true });
    const staged = `${binaryPath}.${process.pid}.tmp`;
    try {
        fs.copyFileSync(source, staged);
        fs.chmodSync(staged, 0o755);
        fs.renameSync(staged, binaryPath);
    } catch (error) {
        fs.rmSync(staged, { force: true });
        throw error;
    }
}

async function downloadBinary(platform, binaryPath) {
    const base = releaseUrl();
    const asset = `etch-${platform}.tar.gz`;
    const sumsText = (await fetchBuffer(`${base}/SHA256SUMS.txt`)).toString("utf8");
    const archive = await fetchBuffer(`${base}/${asset}`);
    const expected = expectedChecksum(sumsText, asset);
    if (!expected) throw new Error(`SHA256SUMS.txt has no entry for ${asset}`);
    if (crypto.createHash("sha256").update(archive).digest("hex") !== expected) {
        throw new Error(`checksum mismatch for ${asset}; nothing was installed`);
    }
    const work = fs.mkdtempSync(path.join(os.tmpdir(), "etch-"));
    try {
        const archivePath = path.join(work, asset);
        fs.writeFileSync(archivePath, archive);
        stageBinary(extractBinary(archivePath, work), binaryPath);
    } finally {
        fs.rmSync(work, { recursive: true, force: true });
    }
}

function runBinary(binaryPath, args) {
    const child = spawn(binaryPath, args, { stdio: "inherit" });
    for (const signal of FORWARDED_SIGNALS) {
        process.on(signal, () => child.kill(signal));
    }
    child.on("error", (error) => fail(error.message));
    child.on("exit", (code, signal) => {
        if (!signal) {
            process.exitCode = code;
            return;
        }
        for (const forwarded of FORWARDED_SIGNALS) process.removeAllListeners(forwarded);
        process.kill(process.pid, signal);
    });
}

async function main() {
    const binaryPath = path.join(os.homedir(), ".etch", "bin", "etch");
    if (!fs.existsSync(binaryPath)) {
        const platform = detectPlatform();
        process.stderr.write(`etch: downloading ${platform} binary to ${binaryPath}\n`);
        try {
            await downloadBinary(platform, binaryPath);
        } catch (error) {
            fail(error.message);
        }
    }
    runBinary(binaryPath, process.argv.slice(2));
}

main();

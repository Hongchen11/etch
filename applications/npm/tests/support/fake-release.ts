import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { sha256Hex } from "../../src/release/checksum.js";
import { releasePlatformFor } from "../../src/release/platform.js";

const FAKE_BINARY = ["#!/bin/sh", 'echo "args:$*"', 'case "$1" in', "  exit) exit 7 ;;", "  signal) kill -TERM $$ ;;", "esac", ""].join("\n");
const WRONG_DIGEST = "0".repeat(64);

export const RELEASE_PLATFORM = releasePlatformFor(`${process.platform}:${process.arch}`);

const ASSET = `etch-${RELEASE_PLATFORM}.tar.gz`;

export interface FakeRelease {
    goodUrl: string;
    corruptUrl: string;
    missingUrl: string;
    requestCount: () => number;
    stop: () => void;
}

export async function startFakeRelease(): Promise<FakeRelease> {
    const files = releaseFiles(buildArchive());
    let requestCount = 0;

    const server = http.createServer((request, response) => {
        const body = files.get(request.url ?? "");

        requestCount += 1;
        response.writeHead(body ? 200 : 404);
        response.end(body);
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

    const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

    return {
        goodUrl: `${baseUrl}/good`,
        corruptUrl: `${baseUrl}/corrupt`,
        missingUrl: `${baseUrl}/missing`,
        requestCount: () => requestCount,
        stop: () => server.close(),
    };
}

function releaseFiles(archive: Buffer): Map<string, Buffer> {
    return new Map([
        ["/good/SHA256SUMS.txt", Buffer.from(`${sha256Hex(archive)}  ${ASSET}\n`)],
        [`/good/${ASSET}`, archive],
        ["/corrupt/SHA256SUMS.txt", Buffer.from(`${WRONG_DIGEST}  ${ASSET}\n`)],
        [`/corrupt/${ASSET}`, archive],
    ]);
}

function buildArchive(): Buffer {
    const stage = fs.mkdtempSync(path.join(os.tmpdir(), "etch-npm-release-"));

    fs.writeFileSync(path.join(stage, "etch"), FAKE_BINARY, { mode: 0o755 });

    const result = spawnSync("tar", ["-czf", path.join(stage, ASSET), "-C", stage, "etch"]);

    assert.equal(result.status, 0, "tar must build the fixture archive");

    const archive = fs.readFileSync(path.join(stage, ASSET));

    fs.rmSync(stage, { recursive: true, force: true });

    return archive;
}

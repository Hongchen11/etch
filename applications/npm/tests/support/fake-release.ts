import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs";
import http, { type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { sha256Hex } from "../../src/release/checksum.js";
import { releasePlatformFor } from "../../src/release/platform.js";

const FAKE_BINARY = ["#!/bin/sh", 'echo "args:$*"', 'case "$1" in', "  exit) exit 7 ;;", "  signal) kill -TERM $$ ;;", "esac", 'case "$2" in', "  --bogus) exit 2 ;;", "esac", ""].join("\n");
const WRONG_DIGEST = "0".repeat(64);

export const FAKE_MODEL = Buffer.from("fake meaning model\n");
export const RELEASE_PLATFORM = releasePlatformFor(`${process.platform}:${process.arch}`);
export const MODEL_ASSET = "etch-meaning.bin";

const ASSET = `etch-${RELEASE_PLATFORM}.tar.gz`;

export interface FakeRelease {
    goodUrl: string;
    corruptUrl: string;
    missingUrl: string;
    noModelUrl: string;
    missingModelUrl: string;
    corruptModelUrl: string;
    interruptedModelUrl: string;
    requestCount: () => number;
    requestedPaths: () => string[];
    stop: () => void;
}

export async function startFakeRelease(): Promise<FakeRelease> {
    const files = releaseFiles(buildArchive());
    const requested: string[] = [];

    const server = http.createServer((request, response) => {
        const requestPath = request.url ?? "";

        requested.push(requestPath);

        if (requestPath === `/interrupted-model/${MODEL_ASSET}`) return interruptDownload(response);

        const body = files.get(requestPath);

        response.writeHead(body ? 200 : 404);
        response.end(body);
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

    const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

    return {
        goodUrl: `${baseUrl}/good`,
        corruptUrl: `${baseUrl}/corrupt`,
        missingUrl: `${baseUrl}/missing`,
        noModelUrl: `${baseUrl}/no-model`,
        missingModelUrl: `${baseUrl}/missing-model`,
        corruptModelUrl: `${baseUrl}/corrupt-model`,
        interruptedModelUrl: `${baseUrl}/interrupted-model`,
        requestCount: () => requested.length,
        requestedPaths: () => [...requested],
        stop: () => server.close(),
    };
}

function interruptDownload(response: ServerResponse): void {
    const half = FAKE_MODEL.subarray(0, Math.floor(FAKE_MODEL.length / 2));

    response.writeHead(200, { "content-length": String(FAKE_MODEL.length) });
    response.write(half, () => response.destroy());
}

function releaseFiles(archive: Buffer): Map<string, Buffer> {
    const archiveDigest = sha256Hex(archive);
    const modelDigest = sha256Hex(FAKE_MODEL);
    const archiveLine = (digest: string) => `${digest}  ${ASSET}\n`;
    const modelLine = (digest: string) => `${digest}  ${MODEL_ASSET}\n`;
    const goodSums = Buffer.from(archiveLine(archiveDigest) + modelLine(modelDigest));

    return new Map([
        ["/good/SHA256SUMS.txt", goodSums],
        [`/good/${ASSET}`, archive],
        [`/good/${MODEL_ASSET}`, FAKE_MODEL],
        ["/corrupt/SHA256SUMS.txt", Buffer.from(archiveLine(WRONG_DIGEST) + modelLine(modelDigest))],
        [`/corrupt/${ASSET}`, archive],
        ["/no-model/SHA256SUMS.txt", Buffer.from(archiveLine(archiveDigest))],
        [`/no-model/${ASSET}`, archive],
        ["/missing-model/SHA256SUMS.txt", goodSums],
        [`/missing-model/${ASSET}`, archive],
        ["/corrupt-model/SHA256SUMS.txt", Buffer.from(archiveLine(archiveDigest) + modelLine(WRONG_DIGEST))],
        [`/corrupt-model/${ASSET}`, archive],
        [`/corrupt-model/${MODEL_ASSET}`, FAKE_MODEL],
        ["/interrupted-model/SHA256SUMS.txt", goodSums],
        [`/interrupted-model/${ASSET}`, archive],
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

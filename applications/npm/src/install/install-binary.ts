import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { verifyChecksum } from "../release/checksum.js";
import { fetchBuffer } from "../release/download.js";
import { releaseAssetName, releaseBaseUrl } from "../release/release-url.js";
import { writeInstalledVersion } from "../version/version-file.js";

export async function installBinary(
    platform: string,
    binaryPath: string,
    packageVersion: string,
    environment: NodeJS.ProcessEnv,
): Promise<void> {
    const base = releaseBaseUrl(environment, packageVersion);
    const asset = releaseAssetName(platform);
    const sumsText = (await fetchBuffer(`${base}/SHA256SUMS.txt`)).toString("utf8");
    const archive = await fetchBuffer(`${base}/${asset}`);

    verifyChecksum(archive, sumsText, asset);
    stageFromArchive(archive, asset, binaryPath);
    writeInstalledVersion(binaryPath, packageVersion);
}

function stageFromArchive(archive: Buffer, asset: string, binaryPath: string): void {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), "etch-"));

    try {
        const archivePath = path.join(work, asset);

        fs.writeFileSync(archivePath, archive);
        placeBinary(extractBinary(archivePath, work), binaryPath);
    } finally {
        fs.rmSync(work, { recursive: true, force: true });
    }
}

function extractBinary(archivePath: string, directory: string): string {
    const result = spawnSync("tar", ["-xzf", archivePath, "-C", directory], { stdio: "inherit" });

    if (result.status !== 0) throw new Error(`could not extract ${path.basename(archivePath)}`);

    const binary = path.join(directory, "etch");

    if (!fs.existsSync(binary)) throw new Error("the archive has no etch binary");

    return binary;
}

function placeBinary(source: string, binaryPath: string): void {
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

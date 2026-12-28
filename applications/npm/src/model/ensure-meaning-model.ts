import fs from "node:fs";
import { writeAtomically } from "../install/write-atomically.js";
import { expectedChecksum, sha256Hex, verifyChecksum } from "../release/checksum.js";
import { fetchBuffer } from "../release/download.js";
import { releaseBaseUrl } from "../release/release-url.js";
import { MEANING_MODEL_ASSET } from "./meaning-model.js";

export async function ensureMeaningModel(modelPath: string, packageVersion: string, environment: NodeJS.ProcessEnv): Promise<void> {
    try {
        await installMeaningModel(modelPath, packageVersion, environment);
    } catch (error) {
        process.stderr.write(
            `etch: meaning model not installed (${(error as Error).message}): etch works by words until etch init runs again\n`,
        );
    }
}

async function installMeaningModel(modelPath: string, packageVersion: string, environment: NodeJS.ProcessEnv): Promise<void> {
    const base = releaseBaseUrl(environment, packageVersion);
    const sumsText = (await fetchBuffer(`${base}/SHA256SUMS.txt`)).toString("utf8");
    const expected = expectedChecksum(sumsText, MEANING_MODEL_ASSET);

    if (expected === undefined) return;
    if (installedDigest(modelPath) === expected) return;

    const model = await fetchBuffer(`${base}/${MEANING_MODEL_ASSET}`);

    verifyChecksum(model, sumsText, MEANING_MODEL_ASSET);
    writeAtomically(modelPath, model);
    process.stderr.write(`etch: installed ${modelPath}\n`);
}

function installedDigest(modelPath: string): string | undefined {
    if (!fs.existsSync(modelPath)) return undefined;

    return sha256Hex(fs.readFileSync(modelPath));
}

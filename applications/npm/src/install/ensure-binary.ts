import fs from "node:fs";
import { installBinary } from "./install-binary.js";
import { detectReleasePlatform } from "../release/platform.js";
import { compareVersions } from "../version/compare-versions.js";
import { readInstalledVersion } from "../version/version-file.js";

export async function ensureBinary(binaryPath: string, packageVersion: string, environment: NodeJS.ProcessEnv): Promise<void> {
    if (!fs.existsSync(binaryPath)) {
        const platform = detectReleasePlatform();

        process.stderr.write(`etch: downloading ${platform} binary to ${binaryPath}\n`);
        await installBinary(platform, binaryPath, packageVersion, environment);

        return;
    }

    const installedVersion = readInstalledVersion(binaryPath);

    if (installedVersion === undefined || compareVersions(installedVersion, packageVersion) >= 0) return;

    await upgradeBinary(binaryPath, installedVersion, packageVersion, environment);
}

async function upgradeBinary(
    binaryPath: string,
    installedVersion: string,
    packageVersion: string,
    environment: NodeJS.ProcessEnv,
): Promise<void> {
    process.stderr.write(`etch: upgrading binary ${installedVersion} to ${packageVersion}\n`);

    try {
        await installBinary(detectReleasePlatform(), binaryPath, packageVersion, environment);
    } catch (error) {
        process.stderr.write(`etch: upgrade failed, keeping ${installedVersion}: ${(error as Error).message}\n`);
    }
}

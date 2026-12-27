import fs from "node:fs";
import path from "node:path";

const VERSION_FILE_NAME = "etch.version";

export function versionFilePath(binaryPath: string): string {
    return path.join(path.dirname(binaryPath), VERSION_FILE_NAME);
}

export function readInstalledVersion(binaryPath: string): string | undefined {
    const file = versionFilePath(binaryPath);

    if (!fs.existsSync(file)) return undefined;

    return fs.readFileSync(file, "utf8").trim();
}

export function writeInstalledVersion(binaryPath: string, version: string): void {
    const file = versionFilePath(binaryPath);
    const staged = `${file}.${process.pid}.tmp`;

    fs.writeFileSync(staged, `${version}\n`);
    fs.renameSync(staged, file);
}

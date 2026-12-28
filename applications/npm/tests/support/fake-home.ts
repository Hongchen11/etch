import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const OLD_BINARY = "#!/bin/sh\necho old\n";

const createdHomes: string[] = [];

export function freshHome(): string {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "etch-npm-home-"));

    createdHomes.push(home);

    return home;
}

export function removeHomes(): void {
    for (const home of createdHomes) fs.rmSync(home, { recursive: true, force: true });
}

export function installedBinaryPath(home: string): string {
    return path.join(home, ".etch", "bin", "etch");
}

export function writeInstalled(home: string, binary: string, installedVersion?: string): void {
    fs.mkdirSync(path.dirname(installedBinaryPath(home)), { recursive: true });
    fs.writeFileSync(installedBinaryPath(home), binary, { mode: 0o755 });

    if (installedVersion !== undefined) fs.writeFileSync(versionFilePath(home), `${installedVersion}\n`);
}

export function readVersionFile(home: string): string | undefined {
    const file = versionFilePath(home);

    return fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim() : undefined;
}

function versionFilePath(home: string): string {
    return path.join(home, ".etch", "bin", "etch.version");
}

export function meaningModelFile(home: string): string {
    return path.join(home, ".etch", "model", "meaning.bin");
}

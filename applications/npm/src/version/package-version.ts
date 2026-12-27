import fs from "node:fs";

export function readPackageVersion(): string {
    const manifest: { version: string } = JSON.parse(fs.readFileSync(new URL("../../package.json", import.meta.url), "utf8"));

    return manifest.version;
}

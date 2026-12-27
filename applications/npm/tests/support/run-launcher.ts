import { spawn } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const PACKAGE_ROOT = new URL("../../../../", import.meta.url);
const LAUNCHER = fileURLToPath(new URL("dist/main.js", PACKAGE_ROOT));

export const PACKAGE_VERSION: string = JSON.parse(fs.readFileSync(new URL("package.json", PACKAGE_ROOT), "utf8")).version;

export interface LauncherResult {
    status: number | null;
    signal: NodeJS.Signals | null;
    stdout: string;
    stderr: string;
}

export function runLauncher(home: string, args: string[], downloadUrl: string): Promise<LauncherResult> {
    return new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [LAUNCHER, ...args], {
            env: { PATH: process.env.PATH ?? "", HOME: home, ETCH_DOWNLOAD_URL: downloadUrl },
        });
        let stdout = "";
        let stderr = "";

        child.stdout.on("data", (chunk) => (stdout += chunk));
        child.stderr.on("data", (chunk) => (stderr += chunk));
        child.on("error", reject);
        child.on("close", (status, signal) => resolve({ status, signal, stdout, stderr }));
    });
}

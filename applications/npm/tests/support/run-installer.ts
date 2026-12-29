import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { LauncherResult } from "./run-launcher.js";

const INSTALL_SCRIPT = fileURLToPath(new URL("../../../../../../install.sh", import.meta.url));

export function runInstaller(home: string, downloadUrl: string, pathPrefix = ""): Promise<LauncherResult> {
    return new Promise((resolve, reject) => {
        const child = spawn("sh", [INSTALL_SCRIPT], {
            detached: true,
            env: { PATH: `${pathPrefix}${process.env.PATH ?? ""}`, HOME: home, ETCH_DOWNLOAD_URL: downloadUrl },
        });
        let stdout = "";
        let stderr = "";

        child.stdout.on("data", (chunk) => (stdout += chunk));
        child.stderr.on("data", (chunk) => (stderr += chunk));
        child.on("error", reject);
        child.on("close", (status, signal) => resolve({ status, signal, stdout, stderr }));
    });
}

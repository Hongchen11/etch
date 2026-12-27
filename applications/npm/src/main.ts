#!/usr/bin/env node
import os from "node:os";
import path from "node:path";
import { ensureBinary } from "./install/ensure-binary.js";
import { readPackageVersion } from "./version/package-version.js";
import { runBinary } from "./process/run-binary.js";

async function main(): Promise<void> {
    const binaryPath = path.join(os.homedir(), ".etch", "bin", "etch");

    await ensureBinary(binaryPath, readPackageVersion(), process.env);
    await runBinary(binaryPath, process.argv.slice(2));
}

main().catch((error: Error) => {
    process.stderr.write(`etch: ${error.message}\n`);
    process.exitCode = 1;
});

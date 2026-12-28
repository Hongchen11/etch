#!/usr/bin/env node
import os from "node:os";
import path from "node:path";
import { ensureBinary } from "./install/ensure-binary.js";
import { ensureMeaningModel } from "./model/ensure-meaning-model.js";
import { meaningModelPath } from "./model/meaning-model.js";
import { readPackageVersion } from "./version/package-version.js";
import { runBinary } from "./process/run-binary.js";

const INTERACTIVE_COMMANDS = new Set(["init"]);

async function main(): Promise<void> {
    const home = os.homedir();
    const binaryPath = path.join(home, ".etch", "bin", "etch");
    const args = process.argv.slice(2);
    const packageVersion = readPackageVersion();

    await ensureBinary(binaryPath, packageVersion, process.env);

    if (INTERACTIVE_COMMANDS.has(args[0])) await ensureMeaningModel(meaningModelPath(home), packageVersion, process.env);

    await runBinary(binaryPath, args);
}

main().catch((error: Error) => {
    process.stderr.write(`etch: ${error.message}\n`);
    process.exitCode = 1;
});

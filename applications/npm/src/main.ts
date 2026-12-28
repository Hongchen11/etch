#!/usr/bin/env node
import os from "node:os";
import path from "node:path";
import { ensureBinary } from "./install/ensure-binary.js";
import { ensureMeaningModel } from "./model/ensure-meaning-model.js";
import { meaningModelPath } from "./model/meaning-model.js";
import { readPackageVersion } from "./version/package-version.js";
import { runBinary } from "./process/run-binary.js";

const HELP_FLAGS = new Set(["--help", "-h"]);
const USAGE_EXIT_CODE = 2;

async function main(): Promise<void> {
    const home = os.homedir();
    const binaryPath = path.join(home, ".etch", "bin", "etch");
    const args = process.argv.slice(2);
    const packageVersion = readPackageVersion();

    await ensureBinary(binaryPath, packageVersion, process.env);

    await runBinary(binaryPath, args);

    if (isValidInit(args)) await ensureMeaningModel(meaningModelPath(home), packageVersion, process.env);
}

function isValidInit([command, firstOption]: string[]): boolean {
    return command === "init" && !HELP_FLAGS.has(firstOption) && process.exitCode !== USAGE_EXIT_CODE;
}

main().catch((error: Error) => {
    process.stderr.write(`etch: ${error.message}\n`);
    process.exitCode = 1;
});

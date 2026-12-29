import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { freshHome, removeHomes } from "../support/fake-home.js";
import { runInstaller } from "../support/run-installer.js";

test("the installer stops on Git Bash with a WSL hint and installs nothing", async () => {
    const shimDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "etch-uname-"));
    const home = freshHome();

    fs.writeFileSync(path.join(shimDirectory, "uname"), "#!/bin/sh\necho MINGW64_NT-10.0-19045:x86_64\n", { mode: 0o755 });

    const result = await runInstaller(home, "http://localhost:1", `${shimDirectory}:`);

    fs.rmSync(shimDirectory, { recursive: true, force: true });
    removeHomes();

    assert.equal(result.status, 1);
    assert.match(result.stderr, /etch install: Etch does not run natively on Windows; run it inside WSL/);
    assert.equal(fs.existsSync(path.join(home, ".etch")), false);
});

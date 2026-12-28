import fs from "node:fs";
import path from "node:path";

export function writeAtomically(destination: string, bytes: Buffer): void {
    fs.mkdirSync(path.dirname(destination), { recursive: true });

    const staged = `${destination}.${process.pid}.tmp`;

    try {
        fs.writeFileSync(staged, bytes);
        fs.renameSync(staged, destination);
    } catch (error) {
        fs.rmSync(staged, { force: true });

        throw error;
    }
}

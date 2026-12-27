import crypto from "node:crypto";

export function sha256Hex(bytes: Buffer): string {
    return crypto.createHash("sha256").update(bytes).digest("hex");
}

export function expectedChecksum(sumsText: string, assetName: string): string | undefined {
    const entry = sumsText
        .split("\n")
        .map((line) => line.trim().split(/\s+/))
        .find(([, name]) => name === assetName);

    return entry?.[0];
}

export function verifyChecksum(archive: Buffer, sumsText: string, assetName: string): void {
    const expected = expectedChecksum(sumsText, assetName);

    if (!expected) throw new Error(`SHA256SUMS.txt has no entry for ${assetName}`);
    if (sha256Hex(archive) !== expected) throw new Error(`checksum mismatch for ${assetName}; nothing was installed`);
}

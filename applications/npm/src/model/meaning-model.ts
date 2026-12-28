import path from "node:path";

export const MEANING_MODEL_ASSET = "etch-meaning.bin";

export function meaningModelPath(home: string): string {
    return path.join(home, ".etch", "model", "meaning.bin");
}

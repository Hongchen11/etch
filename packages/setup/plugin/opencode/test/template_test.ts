import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const PLUGIN_SOURCE = readFileSync(join(import.meta.dir, "../plugin/etch.ts"), "utf8");
const TEMPLATE_SOURCE = readFileSync(join(import.meta.dir, "../../opencode_template.blood"), "utf8");

function rawStrings(text: string): string[] {
    return [...text.matchAll(/r#"([\s\S]*?)"#/g)].map((match) => match[1]);
}

test("the blood template is the plugin with the binary path left out", () => {
    const [before, after] = rawStrings(TEMPLATE_SOURCE);

    expect(PLUGIN_SOURCE.replace(/  const installed = .*;\n/, "")).toBe(before + after);
});

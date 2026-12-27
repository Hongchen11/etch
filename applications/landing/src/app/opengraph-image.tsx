import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { readBarText } from "@/benchmark/summary";
import { BRAND_COLORS } from "@/styles/colors";

export const alt = "Etch, the fastest memory for coding agents";

export const size = { width: 1200, height: 630 };

export const contentType = "image/png";

export default async function OpenGraphImage(): Promise<ImageResponse> {
  const [painting, mark, displayFont, wordmarkFont] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/artwork/island-of-the-dead.jpg"), "base64"),
    readFile(join(process.cwd(), "src/app/icon.svg"), "base64"),
    readFile(join(process.cwd(), "src/assets/fonts/im-fell-dw-pica.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/gabarito-semibold.ttf")),
  ]);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: BRAND_COLORS.night, color: BRAND_COLORS.bone }}>
        <img src={`data:image/jpeg;base64,${painting}`} width={1200} height={646} style={{ position: "absolute", left: 0, top: -8 }} />
        <div style={{ display: "flex", flexDirection: "column", padding: 64, width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 48, fontFamily: "Gabarito" }}>
            <img src={`data:image/svg+xml;base64,${mark}`} width={72} height={72} />
            etch
          </div>
          <div style={{ display: "flex", marginTop: 36, maxWidth: 620, fontSize: 76, lineHeight: 1.02 }}>The fastest memory for coding agents.</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 30, color: BRAND_COLORS.bone }}>
            {`${readBarText("promptHook", "Etch")} per hook. No daemon. No network access.`}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [
      { name: "IM Fell DW Pica", data: displayFont, weight: 400 },
      { name: "Gabarito", data: wordmarkFont, weight: 600 },
    ] },
  );
}

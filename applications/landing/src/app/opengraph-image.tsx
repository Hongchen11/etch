import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { BRAND_COLORS } from "@/styles/colors";

export const alt = "The fastest memory for agents";

export const size = { width: 1200, height: 630 };

export const contentType = "image/png";

export default async function OpenGraphImage(): Promise<ImageResponse> {
  const [painting, mark, displayFont, wordmarkFont] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/artwork/martin-creation-of-light.jpg"), "base64"),
    readFile(join(process.cwd(), "src/app/icon.svg"), "base64"),
    readFile(join(process.cwd(), "src/assets/fonts/im-fell-dw-pica.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/gabarito-semibold.ttf")),
  ]);
  const cover = { display: "flex", position: "absolute", left: 0, top: 0, width: 1200, height: 630 } as const;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: BRAND_COLORS.night, color: BRAND_COLORS.bone }}>
        <img src={`data:image/jpeg;base64,${painting}`} width={1716} height={660} style={{ position: "absolute", left: -258, top: -8 }} />
        <div style={{ ...cover, backgroundColor: "rgba(11,8,9,0.45)" }} />
        <div style={{ ...cover, backgroundImage: "linear-gradient(to top, rgba(142,18,38,0.95) 0%, rgba(90,10,26,0.7) 20%, rgba(11,8,9,0.55) 42%, rgba(11,8,9,0) 68%)" }} />
        <div style={{ ...cover, flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", fontSize: 92, fontFamily: "IM Fell DW Pica", textShadow: "0 2px 24px rgba(11,8,9,0.9)", textAlign: "center", justifyContent: "center", maxWidth: 800, lineHeight: 1.05 }}>The fastest memory for agents</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 44, fontSize: 34, fontFamily: "Gabarito" }}>
            <img src={`data:image/svg+xml;base64,${mark}`} width={46} height={46} />
            etch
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

import "@/styles/global.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { readBarText } from "@/benchmark/summary";
import { BRAND_COLORS } from "@/styles/colors";
import { DISPLAY_FONT, MONO_FONT, SANS_FONT } from "@/styles/fonts";

type RootLayoutProperties = {
  children: ReactNode;
};

const TITLE = "Etch, the fastest memory for coding agents";

const DESCRIPTION = `A hook captures every session in ${readBarText("promptHook", "Etch")}, rules keep only what matters and three MCP tools search it. One binary, no daemon, no network.`;

export const metadata: Metadata = {
  title: { default: TITLE, template: "%s | Etch" },
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: "Etch", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: BRAND_COLORS.night,
  colorScheme: "dark",
};

export default function RootLayout(properties: RootLayoutProperties): ReactNode {
  return (
    <html lang="en" className={`${DISPLAY_FONT.variable} ${SANS_FONT.variable} ${MONO_FONT.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <SiteHeader />
        {properties.children}
        <SiteFooter />
      </body>
    </html>
  );
}

import "@/styles/global.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { EntranceMemory } from "@/components/motion/entrance-memory";
import { VISITED_SCRIPT } from "@/components/motion/visited-script";
import { SoftwareJsonLd } from "@/components/seo/software-json-ld";
import { readBarText } from "@/benchmark/summary";
import { SITE_URL } from "@/content/site";
import { BRAND_COLORS } from "@/styles/colors";
import { DISPLAY_FONT, MONO_FONT, SANS_FONT, WORDMARK_FONT } from "@/styles/fonts";

type RootLayoutProperties = {
  children: ReactNode;
};

const TITLE = "Etch, the fastest memory for coding agents";

const DESCRIPTION = `A hook captures every session in ${readBarText("promptHook", "Etch")}, rules keep only what matters and three MCP tools search it. One binary, no daemon, and nothing leaves your machine while the session review is off.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s | Etch" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: "Etch", type: "website", url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: BRAND_COLORS.night,
  colorScheme: "dark",
};

export default function RootLayout(properties: RootLayoutProperties): ReactNode {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={[DISPLAY_FONT, WORDMARK_FONT, SANS_FONT, MONO_FONT].map((font) => font.variable).join(" ")}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: VISITED_SCRIPT }} />
      </head>
      <body className="font-sans text-sm antialiased">
        <SoftwareJsonLd />
        <EntranceMemory />
        <div className="isolate min-h-dvh overflow-x-clip">
          <SiteHeader />
          {properties.children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}

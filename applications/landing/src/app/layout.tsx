import "@/styles/global.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SoftwareJsonLd } from "@/components/seo/software-json-ld";
import { readBarText } from "@/benchmark/summary";
import { SITE_URL } from "@/content/site";
import { BRAND_COLORS } from "@/styles/colors";
import { DISPLAY_FONT, MONO_FONT, SANS_FONT, WORDMARK_FONT } from "@/styles/fonts";

type RootLayoutProperties = {
  children: ReactNode;
};

const TITLE = "Etch: the fastest memory for coding agents";

const DESCRIPTION = `A hook captures every session in ${readBarText("promptHook", "Etch")} and rules keep only what matters. Three MCP tools search it from one binary with no daemon.`;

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
    <html lang="en" data-scroll-behavior="smooth" className={[DISPLAY_FONT, WORDMARK_FONT, SANS_FONT, MONO_FONT].map((font) => font.variable).join(" ")}>
      <body className="font-sans text-sm antialiased">
        <SoftwareJsonLd />
        <div className="isolate min-h-dvh overflow-x-clip">
          <SiteHeader />
          {properties.children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}

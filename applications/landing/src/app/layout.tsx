import "@/styles/global.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";

import { DISPLAY_FONT, SANS_FONT } from "@/styles/fonts";

type RootLayoutProperties = {
  children: ReactNode;
};

export const metadata: Metadata = {
  title: "Etch",
  description: "The fastest memory for coding agents. Captures every session in 4 ms and keeps only what matters.",
};

export default function RootLayout(properties: RootLayoutProperties): ReactNode {
  return (
    <html lang="en" className={`${DISPLAY_FONT.variable} ${SANS_FONT.variable}`}>
      <body className="min-h-dvh font-sans antialiased">{properties.children}</body>
    </html>
  );
}

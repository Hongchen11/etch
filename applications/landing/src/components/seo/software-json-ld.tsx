import type { ReactNode } from "react";

import { REPOSITORY_URL, SITE_URL, AUTHOR } from "@/content/site";

const SOFTWARE = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Etch",
  description: "A local memory for coding agents. Hooks record each session, rules keep what matters and MCP tools search it.",
  url: SITE_URL,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Linux, macOS",
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  license: `${REPOSITORY_URL}/blob/main/LICENSE`,
  codeRepository: REPOSITORY_URL,
  author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url },
};

export function SoftwareJsonLd(): ReactNode {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE) }} />;
}

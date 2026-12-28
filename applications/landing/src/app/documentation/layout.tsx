import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { RootProvider } from "fumadocs-ui/provider/next";
import type { ReactNode } from "react";

import { documentationSource } from "@/documentation/source";

type DocumentationLayoutProperties = {
  children: ReactNode;
};

export default function DocumentationLayout(properties: DocumentationLayoutProperties): ReactNode {
  return (
    <RootProvider theme={{ enabled: false }}>
      <main>
        <DocsLayout tree={documentationSource.getPageTree()} nav={{ title: "Documentation", url: "/documentation" }} themeSwitch={{ enabled: false }} sidebar={{ collapsible: false }}>
          {properties.children}
        </DocsLayout>
      </main>
    </RootProvider>
  );
}

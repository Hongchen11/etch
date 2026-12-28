import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import defaultComponents from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { CopyPageButton } from "@/components/documentation/copy-page-button";
import { documentationSource } from "@/documentation/source";

type RouteProperties = {
  params: Promise<{ slug?: string[] }>;
};

export const dynamicParams = false;

export function generateStaticParams(): { slug?: string[] }[] {
  return documentationSource.generateParams();
}

async function findPage(properties: RouteProperties) {
  const { slug } = await properties.params;
  const page = documentationSource.getPage(slug);

  if (!page) notFound();

  return page;
}

export async function generateMetadata(properties: RouteProperties): Promise<Metadata> {
  const page = await findPage(properties);

  return { title: page.data.title, description: page.data.description };
}

export default async function DocumentationRoute(properties: RouteProperties): Promise<ReactNode> {
  const page = await findPage(properties);
  const { body: Body, toc } = await page.data.load();
  const markdown = `# ${page.data.title}\n\n${page.data.description}\n\n${await page.data.getText("processed")}`;

  return (
    <DocsPage toc={toc}>
      <CopyPageButton markdown={markdown} />
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <Body components={defaultComponents} />
      </DocsBody>
    </DocsPage>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { MenuDrawer } from "@/components/documentation/navigation/menu-drawer";
import { PageNavigation } from "@/components/documentation/navigation/page-navigation";
import { TableOfContents } from "@/components/documentation/navigation/table-of-contents";
import { Sidebar } from "@/components/documentation/navigation/sidebar";
import { Article } from "@/components/documentation/page/article";
import { SearchDialog } from "@/components/documentation/search/search-dialog";
import { Entrance } from "@/components/motion/entrance";
import { DOCUMENTATION_PAGES } from "@/content/documentation/groups";
import { buildSearchEntries } from "@/content/documentation/model/search";
import type { DocumentationPage } from "@/content/documentation/model/types";

type RouteProperties = {
  params: Promise<{ slug?: string[] }>;
};

const SEARCH_ENTRIES = buildSearchEntries(DOCUMENTATION_PAGES);

export const dynamicParams = false;

export function generateStaticParams(): { slug: string[] }[] {
  return DOCUMENTATION_PAGES.map((page) => ({ slug: page.slug ? [page.slug] : [] }));
}

async function findPage(properties: RouteProperties): Promise<DocumentationPage> {
  const { slug } = await properties.params;
  const page = DOCUMENTATION_PAGES.find((candidate) => candidate.slug === (slug?.join("/") ?? ""));

  if (!page) notFound();

  return page;
}

export async function generateMetadata(properties: RouteProperties): Promise<Metadata> {
  const page = await findPage(properties);

  return { title: page.title, description: page.lead };
}

export default async function DocumentationRoute(properties: RouteProperties): Promise<ReactNode> {
  const page = await findPage(properties);

  return (
    <main className="grid grid-cols-1 gap-x-8 px-6 pt-6 pb-20 sm:px-16 md:grid-cols-[10rem_minmax(0,1fr)] md:pt-12 lg:grid-cols-[10rem_minmax(0,1fr)_8rem]">
      <Entrance>
        <div className="mb-8 flex items-center gap-2 md:mb-7">
          <MenuDrawer key={page.slug} currentSlug={page.slug} />
          <SearchDialog entries={SEARCH_ENTRIES} />
        </div>
        <div className="hidden md:block">
          <Sidebar currentSlug={page.slug} />
        </div>
      </Entrance>
      <div className="min-w-0">
        <Article key={page.slug} page={page} />
        <PageNavigation currentSlug={page.slug} />
      </div>
      <TableOfContents page={page} />
    </main>
  );
}

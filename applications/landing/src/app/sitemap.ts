import type { MetadataRoute } from "next";

import { SITE_URL } from "@/content/site";
import { documentationSource } from "@/documentation/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/benchmark", ...documentationSource.getPages().map((page) => page.url)];

  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}

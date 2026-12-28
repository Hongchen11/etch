import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { applyMdxPreset } from "fumadocs-mdx/config";

const documentation = defineDocs({
  dir: "content/documentation",
  docs: {
    postprocess: { includeProcessedMarkdown: true },
    mdxOptions: applyMdxPreset({ rehypeCodeOptions: { themes: { light: "vesper", dark: "vesper" } } }),
  },
});

export const documentationSource = loader(documentation.toFumadocsSource(), { baseUrl: "/documentation" });

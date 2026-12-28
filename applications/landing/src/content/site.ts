export const SITE_URL = "https://tryetch.site";

export const REPOSITORY_URL = "https://github.com/francogalfre/etch";

export const BENCHMARK_README_URL = `${REPOSITORY_URL}/blob/main/benchmark/README.md`;

export const INSTALL_COMMAND = "npx etch-memory init";

export const AGENT_PROMPT = `Install and configure Etch, a local memory for coding agents, on this computer. Follow ${SITE_URL}/llms.txt exactly, then verify it and tell me what changed.`;

export const AUTHOR = { name: "Franco Galfré", url: "https://github.com/francogalfre" } as const;

export const LICENSE_NAME = "MIT license";

export const NAVIGATION_LINKS = [
  { label: "Benchmark", href: "/benchmark" },
  { label: "Documentation", href: "/documentation" },
  { label: "GitHub", href: REPOSITORY_URL },
] as const;

export const FOOTER_LINKS = [
  { label: "Repository", href: REPOSITORY_URL },
  { label: "Documentation", href: "/documentation" },
  { label: "Benchmark", href: "/benchmark" },
  { label: "llms.txt", href: "/llms.txt" },
] as const;

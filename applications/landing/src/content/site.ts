export const REPOSITORY_URL = "https://github.com/francogalfre/etch";

export const INSTALL_COMMAND = "npx etch-memory init";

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
] as const;

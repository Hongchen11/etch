export const REPOSITORY_URL = "https://github.com/francogalfre/etch";

export const INSTALL_SCRIPT_URL = "https://raw.githubusercontent.com/francogalfre/etch/main/install.sh";

export const INSTALL_OPTIONS = [
  { id: "npm", command: "npx etch-memory init" },
  { id: "curl", command: `curl -fsSL ${INSTALL_SCRIPT_URL} | sh` },
] as const;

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

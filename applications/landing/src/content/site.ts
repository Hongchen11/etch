export const REPOSITORY_URL = "https://github.com/francogalfre/etch";

export const INSTALL_SCRIPT_URL = "https://raw.githubusercontent.com/francogalfre/etch/main/install.sh";

export const INSTALL_COMMANDS = [`curl -fsSL ${INSTALL_SCRIPT_URL} | sh`, "etch init"] as const;

export const NAVIGATION_LINKS = [
  { label: "Benchmark", href: "/benchmark" },
  { label: "GitHub", href: REPOSITORY_URL },
] as const;

export const ARTWORK_CREDIT =
  "Arnold Böcklin, Island of the Dead (1880). Francisco Goya, The sleep of reason produces monsters (1799). Public domain, The Metropolitan Museum of Art.";

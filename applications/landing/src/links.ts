export const REPOSITORY_URL = "https://github.com/francogalfre/etch";

export const INSTALL_SCRIPT_URL = "https://raw.githubusercontent.com/francogalfre/etch/main/install.sh";

export const INSTALL_COMMANDS = [`curl -fsSL ${INSTALL_SCRIPT_URL} | sh`, "etch init"] as const;

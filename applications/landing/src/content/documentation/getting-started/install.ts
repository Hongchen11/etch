import { code, heading, paragraph } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const INSTALL_PAGE: DocumentationPage = {
  slug: "install",
  title: "Install",
  lead: "Linux x86_64, Linux arm64 and macOS arm64.",
  blocks: [
    heading("With npm"),
    paragraph("Needs Node 18 or newer. The first run downloads the release binary, checks its SHA-256 and puts it in `~/.etch/bin/etch`."),
    code("npx etch-memory init"),
    heading("With the install script"),
    code("curl -fsSL https://raw.githubusercontent.com/francogalfre/etch/main/install.sh | sh"),
    paragraph("Add `~/.etch/bin` to your `PATH`, then connect your agents."),
    code("etch init"),
    heading("Check it"),
    code("etch --version\netch doctor"),
  ],
};

import type { DocumentationSection } from "@/content/documentation/types";
import { INSTALL_OPTIONS } from "@/content/site";

export const INSTALL_SECTION: DocumentationSection = {
  id: "install",
  title: "Install",
  blocks: [
    {
      text: "One binary for Linux x86_64, Linux arm64 and macOS arm64. With npm you need Node 18 or newer.",
      commands: [{ command: INSTALL_OPTIONS[0].command }],
    },
    {
      text: "Or use the install script, then connect your agents. It puts the binary in ~/.etch/bin.",
      commands: [{ command: INSTALL_OPTIONS[1].command }, { command: "etch init" }],
    },
  ],
};

import { code, heading, paragraph } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const TROUBLESHOOTING_PAGE: DocumentationPage = {
  slug: "troubleshooting",
  title: "Troubleshooting",
  lead: "Start with the doctor. Each problem it finds comes with a command.",
  blocks: [
    code("etch doctor"),
    heading("No memories appear"),
    paragraph("Start a new session after `init` and let it finish. Memories are made when the session stops."),
    heading("Codex records nothing"),
    paragraph("Run `/hooks` in Codex and approve the Etch hooks."),
    heading("Hook errors"),
    paragraph("Hooks stay silent. Their errors go to `~/.etch/errors.log`."),
    heading("init left a file alone"),
    paragraph("When it cannot edit a file safely it says why and prints what to add by hand."),
  ],
};

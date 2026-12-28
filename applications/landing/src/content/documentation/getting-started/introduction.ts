import { code, heading, paragraph } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const INTRODUCTION_PAGE: DocumentationPage = {
  slug: "",
  title: "Introduction",
  lead: "Etch is a memory for coding agents. It records each session and keeps what matters for the next one.",
  blocks: [
    paragraph("One small binary and no daemon. With the session review off, nothing leaves your machine."),
    heading("First memory"),
    code("npx etch-memory init"),
    paragraph("Start a new agent session, work, and let it finish. Then ask what was kept."),
    code("etch list"),
    paragraph("The next session in the same project is told about it when it starts."),
  ],
};

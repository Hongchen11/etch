import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const MEMORY_COMMANDS_PAGE: DocumentationPage = {
  slug: "memory-commands",
  title: "Memories",
  lead: "Read and change what is kept for the current project.",
  blocks: [
    heading("search"),
    code('etch search "database port" --limit 5'),
    heading("list"),
    code("etch list --kind fix --limit 50"),
    heading("show"),
    code("etch show 12"),
    paragraph("Prints the memory and every older version it replaced, with date and agent."),
    heading("save"),
    code('etch save "Port" "The API listens on 8080"'),
    paragraph("`--kind` is goal, fix, preference or decision, the default. `--replaces <id>` marks an older memory as replaced. The same title with a new body is a new version that replaces the old one."),
    heading("forget"),
    code("etch forget 12\netch forget --session <id>"),
    paragraph("Forgetting the newest version makes the one before it current again."),
    heading("context"),
    code("etch context"),
    paragraph("Prints what a new session is told."),
    heading("vacuum"),
    code("etch vacuum"),
    paragraph("Shrinks the database file."),
    heading("Everywhere"),
    table([
      ["--database <path>", "Use another database."],
      ["--project <path>", "Work on another project."],
    ]),
  ],
};

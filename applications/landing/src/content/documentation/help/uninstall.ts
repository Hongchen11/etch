import { code, heading, paragraph } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const UNINSTALL_PAGE: DocumentationPage = {
  slug: "uninstall",
  title: "Uninstall",
  lead: "Only Etch's own entries are removed.",
  blocks: [
    heading("From every agent"),
    code("etch uninstall"),
    paragraph("It asks before deleting your memories and keeps them by default. `--delete-memories` also erases them, and `--yes` skips the question."),
    heading("The program"),
    code("rm ~/.etch/bin/etch"),
  ],
};

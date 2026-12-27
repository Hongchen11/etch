import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const CONFIGURATION_PAGE: DocumentationPage = {
  slug: "configuration",
  title: "Settings",
  lead: "Everything works without a configuration file.",
  blocks: [
    heading("Database path"),
    paragraph("The first one set wins."),
    table([
      ["--database <path>", "For one command."],
      ["ETCH_DATABASE", "An environment variable."],
      ["database", "A line in the configuration file."],
      ["scope = project", "`.etch/etch.db` in the project, added to `.gitignore` by `init`."],
      ["~/.etch/etch.db", "The default."],
    ]),
    heading("Configuration file"),
    paragraph("`~/.etch/config`, one `name = value` per line."),
    code("database = ~/memory/etch.db\ncontext_budget = 500\nretention_days = 7"),
    table([
      ["context_budget", "Size of the session index in tokens."],
      ["retention_days", "How long session journals are kept."],
    ]),
  ],
};

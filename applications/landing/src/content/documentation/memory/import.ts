import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const IMPORT_PAGE: DocumentationPage = {
  slug: "import",
  title: "Import",
  lead: "Bring your history from claude-mem or engram. Their databases are only read.",
  blocks: [
    heading("claude-mem"),
    paragraph("Reads `~/.claude-mem/claude-mem.db`, or the folder in `CLAUDE_MEM_DATA_DIR`."),
    code("etch import claude-mem --dry-run\netch import claude-mem"),
    heading("engram"),
    paragraph("Reads `~/.engram/engram.db`, or the folder in `ENGRAM_DATA_DIR`."),
    code("etch import engram --dry-run\netch import engram"),
    heading("Options"),
    table([
      ["--dry-run", "Show what would be imported and write nothing."],
      ["--path <file>", "Read another database."],
      ["--project <folder>", "Bring in a project whose folder Etch cannot tell."],
    ]),
    paragraph("Running an import twice does not duplicate memories."),
  ],
};

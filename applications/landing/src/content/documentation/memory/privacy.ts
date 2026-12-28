import { heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const PRIVACY_PAGE: DocumentationPage = {
  slug: "privacy",
  title: "Privacy",
  lead: "With the session review off, nothing leaves your machine.",
  blocks: [
    paragraph("No package declares the network capability, so the compiler rejects code that opens a connection. Your agent can still send what it reads from memory to its own model."),
    heading("Session review"),
    paragraph("Off by default. `review = on` in `~/.etch/config` makes Etch ask `claude` once per session to review it, which sends the redacted session to your own Claude account and spends its tokens."),
    heading("What is captured"),
    paragraph("Prompts, commands and whether they failed, changed file paths and final answers."),
    heading("What is redacted"),
    paragraph("Common secret patterns are removed before anything is written. It will not catch every secret."),
    table([
      ["<private>...</private>", "Everything inside is dropped."],
      ["Keys and tokens", "Known prefixes, JWTs, long random strings and private key blocks."],
      ["Named values", "Passwords, secrets and tokens in assignments, fields, flags, headers and URLs."],
    ]),
    heading("On disk"),
    paragraph("Journals and the database can only be read by your user."),
  ],
};

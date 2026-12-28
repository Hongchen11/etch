import { AGENT_GUIDE } from "@/content/agent-guide";
import { documentationSource } from "@/documentation/source";

export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const pages = await Promise.all(
    documentationSource.getPages().map(async (page) => `# ${page.data.title}\n\n${page.data.description ?? ""}\n\n${await page.data.getText("processed")}`),
  );

  return new Response([AGENT_GUIDE, ...pages].join("\n\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}

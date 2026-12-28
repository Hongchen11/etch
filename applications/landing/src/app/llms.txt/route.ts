import { AGENT_GUIDE } from "@/content/agent-guide";

export const dynamic = "force-static";

export function GET(): Response {
  return new Response(AGENT_GUIDE, { headers: { "content-type": "text/plain; charset=utf-8" } });
}

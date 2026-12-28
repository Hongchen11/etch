import { UNMEASURED_TOOLS } from "@/benchmark/summary";
import { BENCHMARK_README_URL, REPOSITORY_URL } from "@/content/site";

export type Question = {
  question: string;
  answer: string;
  link?: { label: string; href: string };
};

const BENCHMARK_GAPS = `${UNMEASURED_TOOLS.length} more tools need an account or an API key, so they were not measured. Versions, method, raw results and every case where another tool beats Etch are in the benchmark README.`;

const BENCHMARK_LINK = { label: "Read the benchmark README", href: BENCHMARK_README_URL };

const PRODUCT_QUESTIONS: Question[] = [
  {
    question: "Does anything leave my machine?",
    answer:
      "No package of Etch can use the network, and only the installers download anything. The one exception is the session review, off by default: it sends the redacted session to your own Claude account. Your agent can still send what it reads from memory to its own model.",
    link: { label: "Privacy", href: "/documentation/privacy" },
  },
  {
    question: "Which agents work with it?",
    answer:
      "Claude Code, Codex, Cursor, Gemini CLI and opencode are recorded automatically. Codex asks you to approve the hooks with /hooks first, and Cursor capture was written from its documentation and not yet run. GitHub Copilot, Devin Desktop, Zed and Amp can search and save through MCP, but nothing is captured from them.",
    link: { label: "Agents", href: "/documentation/other-agents" },
  },
  {
    question: "How is it different from claude-mem or a CLAUDE.md file?",
    answer:
      "A CLAUDE.md file holds what you write by hand. Etch records sessions on its own and hands the agent a short index it can search. claude-mem records too, through a background worker and a second model that writes its memories. Etch has no worker, and a model reviews a session only if you turn that on. In the benchmark claude-mem found the right memory in 34 of 36 questions and Etch in 32.",
    link: { label: "How claude-mem and engram work", href: `${REPOSITORY_URL}/blob/main/documentation/comparison.md` },
  },
  {
    question: "What happens when a decision changes?",
    answer:
      "The new version is stored and the old one is marked as replaced. Only the current one is served and the history stays readable. If nothing in the new wording says what it replaces, both can stay current until the agent or you link them.",
    link: { label: "How memory works", href: "/documentation/how-memory-works" },
  },
];

export const HOME_QUESTIONS: Question[] = [{ question: "What did the benchmark leave out?", answer: BENCHMARK_GAPS, link: BENCHMARK_LINK }, ...PRODUCT_QUESTIONS];

export const BENCHMARK_QUESTIONS: Question[] = [{ question: "What is not on this page?", answer: BENCHMARK_GAPS, link: BENCHMARK_LINK }, ...PRODUCT_QUESTIONS];

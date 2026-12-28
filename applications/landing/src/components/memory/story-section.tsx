import type { ReactNode } from "react";

import { ClaudeLogo } from "@/components/agents/logos/claude-logo";
import { OpenaiLogo } from "@/components/agents/logos/openai-logo";
import { ChatLine } from "@/components/memory/chat-turn";
import { KeptMemories } from "@/components/memory/kept-memories";
import { RecallChat } from "@/components/memory/recall-chat";
import { StoryStep } from "@/components/memory/story-step";
import { MorphText } from "@/components/motion/morph-text";
import { RevealGroup } from "@/components/motion/reveal-group";
import { Logo } from "@/components/ui/logo";
import { PROMPT_HOOK_TIME, SESSION_CHAT, SESSION_START_TIME, SESSION_START_TOKENS, STORY_LEAD, STORY_STEPS, STORY_TITLE } from "@/content/story";

const PANELS = [
  {
    header: (
      <>
        <ClaudeLogo />
        Claude Code
      </>
    ),
    footer: `${PROMPT_HOOK_TIME} per prompt`,
    content: SESSION_CHAT.map((turn, position) => <ChatLine key={position} turn={turn} order={3 + position * 4} />),
  },
  {
    header: (
      <>
        <Logo sizeInPixels={14} />
        Session ended
        <span className="ml-auto text-ash">4 memories kept</span>
      </>
    ),
    footer: "Plain rules, no model",
    content: <KeptMemories startOrder={11} />,
  },
  {
    header: (
      <>
        <OpenaiLogo />
        Codex
        <span className="ml-auto text-ash">New session</span>
      </>
    ),
    footer: `${SESSION_START_TIME} to start, ${SESSION_START_TOKENS} tokens`,
    content: <RecallChat startOrder={19} />,
  },
];

export function StorySection(): ReactNode {
  return (
    <section aria-labelledby="story-title" className="mx-auto max-w-6xl px-6 py-28 sm:px-12 sm:py-44">
      <RevealGroup>
        <h2 id="story-title" className="font-display text-[36px] leading-tight sm:text-[52px]">
          <MorphText text={STORY_TITLE} />
        </h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-ash">
          <MorphText text={STORY_LEAD} startOrder={4} />
        </p>
      </RevealGroup>
      <ol className="mt-16 grid gap-x-6 gap-y-5 lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr]">
        {STORY_STEPS.map((step, position) => (
          <StoryStep key={step.title} title={step.title} body={step.body} order={position * 8} header={PANELS[position].header} footer={PANELS[position].footer}>
            {PANELS[position].content}
          </StoryStep>
        ))}
      </ol>
    </section>
  );
}

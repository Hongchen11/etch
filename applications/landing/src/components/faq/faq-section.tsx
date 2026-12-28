import type { ReactNode } from "react";

import { MorphText, orderStyle } from "@/components/motion/morph-text";
import { RevealGroup } from "@/components/motion/reveal-group";
import { TextLink } from "@/components/ui/text-link";
import type { Question } from "@/content/faq";

export function FaqSection(properties: { entries: Question[] }): ReactNode {
  return (
    <section aria-labelledby="questions-title" className="py-20 sm:py-28">
      <RevealGroup>
        <h2 id="questions-title" className="mb-10 font-display text-[36px] leading-tight sm:text-[48px]">
          <MorphText text="Questions." />
        </h2>
        {properties.entries.map((entry, position) => (
          <div key={entry.question} className="morph border-t border-line last:border-b" style={orderStyle(2 + position * 2)}>
            <details name="questions" className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-3 text-base hover:text-blood-bright">
                {entry.question}
                <span aria-hidden="true" className="text-2xl leading-none text-ash transition-[rotate] duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="pb-6 text-base leading-relaxed text-ash">
                <p>{entry.answer}</p>
                {entry.link ? (
                  <p className="mt-3 text-sm">
                    <TextLink href={entry.link.href}>{entry.link.label}</TextLink>
                  </p>
                ) : null}
              </div>
            </details>
          </div>
        ))}
      </RevealGroup>
    </section>
  );
}

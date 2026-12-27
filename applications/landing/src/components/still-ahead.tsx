import Image from "next/image";
import type { ReactNode } from "react";

import sleepOfReason from "@/assets/artwork/sleep-of-reason.jpg";
import { DATASET } from "@/benchmark/summary";

export function StillAhead(): ReactNode {
  return (
    <section aria-labelledby="ahead-title" className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
      <Image
        src={sleepOfReason}
        alt="Francisco Goya's etching The sleep of reason produces monsters: a man sleeps at his desk while owls and bats gather behind him."
        quality={75}
        sizes="(max-width: 1024px) 100vw, 400px"
        className="mx-auto h-auto w-full max-w-sm brightness-75 grayscale"
      />
      <div>
        <h2 id="ahead-title" className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Where the others are still ahead
        </h2>
        <div className="mt-8 max-w-prose space-y-5 leading-relaxed text-ash">
          <p>
            claude-mem has a model watching the session, so it understands things no rule will catch. It also has a web viewer, team features and a large
            community.
          </p>
          <p>engram has a mature terminal interface, sync between machines and a big Spanish speaking audience.</p>
          <p>
            Both mark or update old memories. The prototype we measured did not: on {DATASET.changedDecisionQuestions} questions about a decision that
            changed later, it also returned the old answer.
          </p>
          <p>
            And the recall test is small: {DATASET.sessions} made up sessions and {DATASET.questions} questions. Expect lower numbers on a real project.
          </p>
        </div>
      </div>
    </section>
  );
}

import type { ReactNode } from "react";

import { Dumbbell } from "@/components/charts/dumbbell";
import { Section } from "@/components/layout/section";
import { TextLink } from "@/components/ui/text-link";
import { ETCH, listMeasuredBars, MEASURED_TOOLS } from "@/benchmark/summary";
import { LOSSES, LOSSES_LEAD, LOSSES_TITLE, RIGHT_FIRST_PREFIX } from "@/content/benchmark";

const RIGHT_FIRST_LINES = MEASURED_TOOLS.flatMap((tool) =>
  tool.beatsEtch.filter((line) => line.startsWith(RIGHT_FIRST_PREFIX)).map((line) => ({ tool: tool.label, line })),
);

function compareWithBest(loss: (typeof LOSSES)[number]): ReactNode {
  const bars = listMeasuredBars(loss.metricId);
  const etch = bars.find((bar) => bar.label === ETCH);
  const others = bars.filter((bar) => bar.label !== ETCH);
  const bestValue = (loss.isHigherBetter ? Math.max : Math.min)(...others.map((bar) => bar.value));
  const leaders = others.filter((bar) => bar.value === bestValue);

  if (!etch || leaders.length === 0) return null;

  return (
    <Dumbbell
      key={loss.metricId}
      title={loss.title}
      etch={etch}
      best={leaders[0]}
      bestNames={leaders.length > 2 ? `${leaders.length} tools` : leaders.map((bar) => bar.label).join(" and ")}
      maximum={loss.maximum ?? Math.max(etch.value, bestValue) * 1.15}
      isHigherBetter={loss.isHigherBetter}
    />
  );
}

export function LossesSection(): ReactNode {
  return (
    <Section id="losses" title={LOSSES_TITLE} lead={LOSSES_LEAD}>
      {LOSSES.map(compareWithBest)}
      <ul className="space-y-1 border-t border-line pt-5 text-xs leading-relaxed text-ash">
        {RIGHT_FIRST_LINES.map((entry) => (
          <li key={entry.tool}>
            {entry.tool}: {entry.line}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs text-ash">
        <TextLink href="/benchmark">Every number, every tool</TextLink>
      </p>
    </Section>
  );
}

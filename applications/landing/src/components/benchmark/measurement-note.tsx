import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { MEASUREMENT } from "@/benchmark/summary";

export function MeasurementNote(): ReactNode {
  return (
    <Reveal className="mt-12 space-y-2 text-xs leading-relaxed text-ash">
      <p>
        {MEASUREMENT.date}, {MEASUREMENT.machine}. {MEASUREMENT.note}
      </p>
      <p>
        {MEASUREMENT.shortVersions}. <TextLink href="/benchmark">Every chart</TextLink>
      </p>
    </Reveal>
  );
}

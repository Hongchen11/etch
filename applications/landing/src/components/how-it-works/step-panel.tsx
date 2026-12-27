import type { ComponentType, ReactNode } from "react";

import { ForgetArt } from "@/components/how-it-works/forget-art";
import { ListenArt } from "@/components/how-it-works/listen-art";
import { RecallArt } from "@/components/how-it-works/recall-art";
import { Loop } from "@/components/motion/loop";
import type { HowStepId } from "@/content/how-it-works";

type StepPanelProperties = {
  id: HowStepId;
  title: string;
  body: string;
};

const STEP_ART: Record<HowStepId, ComponentType> = { listen: ListenArt, forget: ForgetArt, recall: RecallArt };

export function StepPanel(properties: StepPanelProperties): ReactNode {
  const Art = STEP_ART[properties.id];

  return (
    <li className="flex flex-col rounded-2xl bg-surface">
      <Loop className="px-6 pt-8 pb-4">
        <Art />
      </Loop>
      <div className="px-6 pt-2 pb-7">
        <h3 className="font-display text-2xl">{properties.title}</h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ash">{properties.body}</p>
      </div>
    </li>
  );
}

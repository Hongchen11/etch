import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { PACKAGES, PRIVACY_LEAD, PRIVACY_TITLE } from "@/content/privacy";

export function Privacy(): ReactNode {
  return (
    <Section id="privacy" title={PRIVACY_TITLE} lead={PRIVACY_LEAD}>
      <Reveal>
        <table className="w-full text-left font-mono text-xs">
          <caption className="sr-only">What each package is allowed to use</caption>
          <tbody>
            {PACKAGES.map((entry) => (
              <tr key={entry.name} className="border-t border-line last:border-b">
                <th scope="row" className="py-3 pr-4 font-normal">
                  {entry.name}
                </th>
                <td className="py-3 text-right text-ash">{entry.capabilities}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
    </Section>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";

import { MEASUREMENT } from "@/benchmark/summary";

export function MeasurementNote(): ReactNode {
  return (
    <p className="mt-6 max-w-3xl text-sm leading-relaxed text-ash">
      Measured on {MEASUREMENT.date} on a {MEASUREMENT.machine}. {MEASUREMENT.note}{" "}
      {MEASUREMENT.versions.map((entry) => `${entry.tool}: ${entry.version}.`).join(" ")}{" "}
      <Link href="/benchmark" className="text-bone underline underline-offset-4">
        See every chart
      </Link>
    </p>
  );
}

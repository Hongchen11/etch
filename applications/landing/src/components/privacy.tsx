import type { ReactNode } from "react";

type PackageCapabilities = {
  name: string;
  capabilities: string;
};

const PACKAGES: PackageCapabilities[] = [
  { name: "etch.memory", capabilities: "none" },
  { name: "etch.capture", capabilities: "none" },
  { name: "etch.search", capabilities: "none" },
  { name: "etch.mcp", capabilities: "none" },
  { name: "etch.store", capabilities: "clock, files, stdio" },
  { name: "etch", capabilities: "clock, environment, files, stdio" },
];

export function Privacy(): ReactNode {
  return (
    <section aria-labelledby="privacy-title" className="bg-surface">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 id="privacy-title" className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Your memory cannot leave your machine.
          </h2>
          <div className="mt-8 max-w-prose space-y-5 leading-relaxed text-ash">
            <p>
              Etch is written in Blood, where a package must declare what it may touch and the compiler checks it. No package in Etch has the network
              capability, so code that tried to open a connection would not build.
            </p>
            <p>Secrets and private blocks are redacted before an event is written to disk.</p>
          </div>
        </div>
        <table className="w-full self-end text-left font-mono text-[13px]">
          <caption className="mb-4 text-left font-sans text-sm text-ash">What each package is allowed to use. Network appears in none.</caption>
          <tbody>
            {PACKAGES.map((entry) => (
              <tr key={entry.name} className="border-t border-bone/10">
                <th scope="row" className="py-3 pr-4 font-normal">
                  {entry.name}
                </th>
                <td className="py-3 text-ash">{entry.capabilities}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

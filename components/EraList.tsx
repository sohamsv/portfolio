import Link from "next/link";
import { ERA_META, rankRepos } from "@/lib/categorize";
import { ERAS, type EraSummary, type MapRepo } from "@/lib/types";

/** The phone version of the map: one block per era with its top projects. */
export function EraList({ repos, eras }: { repos: MapRepo[]; eras: EraSummary[] }) {
  return (
    <div className="grid gap-3">
      {ERAS.slice()
        .reverse()
        .map((era) => {
          const meta = ERA_META[era];
          const summary = eras.find((e) => e.era === era)!;
          const top = repos.filter((r) => r.era === era).sort(rankRepos).slice(0, 3);
          const span =
            summary.firstYear && summary.lastYear
              ? summary.firstYear === summary.lastYear
                ? `${summary.firstYear}`
                : `${summary.firstYear}–${summary.lastYear}`
              : "";
          return (
            <section key={era} className="rounded-2xl p-5 text-space" style={{ background: meta.color }}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-xl font-extrabold">{meta.label}</h3>
                <span className="whitespace-nowrap font-mono text-sm">
                  {summary.count} · {span}
                </span>
              </div>
              <ul className="mt-2 space-y-1 text-[15px]">
                {top.map((r) => (
                  <li key={r.name}>
                    <a href={r.url} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline [overflow-wrap:anywhere]">
                      {r.name} ↗
                    </a>
                  </li>
                ))}
              </ul>
              <Link href={`/projects?era=${era}`} className="mt-3 inline-block text-sm font-extrabold">
                All {summary.count} →
              </Link>
            </section>
          );
        })}
    </div>
  );
}

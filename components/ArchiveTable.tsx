"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ERA_META } from "@/lib/categorize";
import { ERAS, type Era, type MapRepo } from "@/lib/types";

type Filter = Era | "all";

export function ArchiveTable({ repos }: { repos: MapRepo[] }) {
  const [chosen, setChosen] = useState<Filter | null>(null);
  const [query, setQuery] = useState("");
  // Read ?era= in the browser only, so the page itself stays fully static.
  const search = useSyncExternalStore(
    () => () => {},
    () => window.location.search,
    () => "",
  );
  const fromUrl = new URLSearchParams(search).get("era");
  const era: Filter = chosen ?? (fromUrl && (ERAS as string[]).includes(fromUrl) ? (fromUrl as Era) : "all");

  function pick(next: Filter) {
    setChosen(next);
    const url = next === "all" ? "/projects" : `/projects?era=${next}`;
    window.history.replaceState(null, "", url);
  }

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repos
      .filter((r) => era === "all" || r.era === era)
      .filter((r) => !q || `${r.name} ${r.description ?? ""} ${r.language ?? ""}`.toLowerCase().includes(q))
      .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt));
  }, [repos, era, query]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: repos.length };
    for (const r of repos) c[r.era] = (c[r.era] ?? 0) + 1;
    return c;
  }, [repos]);

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        {(["all", ...ERAS] as Filter[]).map((f) => {
          const active = era === f;
          const color = f === "all" ? "#9ef0ff" : ERA_META[f].color;
          return (
            <button
              key={f}
              type="button"
              onClick={() => pick(f)}
              aria-pressed={active}
              className="rounded-full border px-4 py-2 text-sm font-bold transition-colors"
              style={active ? { background: color, borderColor: color, color: "#050816" } : { borderColor: "#2c3360", color }}
            >
              {f === "all" ? "All" : ERA_META[f].label} · {counts[f] ?? 0}
            </button>
          );
        })}
        <label htmlFor="archive-search" className="sr-only">
          Search projects
        </label>
        <input
          id="archive-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, description or language"
          className="ml-auto w-full rounded-full border border-line bg-panel px-4 py-2 text-base outline-none focus:border-cyan sm:w-80"
        />
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[640px] text-left text-[15px]">
          <thead className="bg-panel text-[13px] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Project</th>
              <th className="px-4 py-3 font-semibold">Era</th>
              <th className="px-4 py-3 font-semibold">Language</th>
              <th className="px-4 py-3 text-right font-semibold">Year</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-line align-top hover:bg-panel/60">
                <td className="px-4 py-3">
                  <a href={r.url} target="_blank" rel="noreferrer" className="font-bold text-ink hover:text-cyan [overflow-wrap:anywhere]">
                    {r.name} ↗
                  </a>
                  {r.description && <p className="mt-0.5 text-sm text-muted">{r.description}</p>}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-semibold" style={{ color: ERA_META[r.era].color }}>
                  {ERA_META[r.era].label}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{r.language ?? "—"}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-muted">{r.year}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-muted">
                  No projects match that search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

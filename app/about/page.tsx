import type { Metadata } from "next";
import Link from "next/link";
import { ERA_META, rankRepos } from "@/lib/categorize";
import { getPortfolio } from "@/lib/github";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const p = await getPortfolio();
  const eras = p.eras.filter((e) => e.count > 0);

  return (
    <section className="px-[max(5vw,16px)] pt-4">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h1 className="text-[clamp(36px,5vw,56px)] font-light leading-[1.02] tracking-[-0.03em]">
            Data into <span className="font-extrabold">decisions.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted">
            I&apos;m {p.profile.name}. I started out building websites, moved into machine learning, then spent years on
            analytics and dashboards with GA4, BigQuery and Power BI. Now I build AI agents.
          </p>
          {p.profile.bio && <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-muted">{p.profile.bio}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={p.profile.htmlUrl} target="_blank" rel="noreferrer" className="rounded-full bg-cyan px-5 py-2.5 font-extrabold text-space">
              GitHub ↗
            </a>
            <Link href="/projects" className="rounded-full border border-line px-5 py-2.5 font-bold hover:border-cyan">
              All projects
            </Link>
          </div>
          {p.languages.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-bold text-muted">Languages across my repos</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {p.languages.map((l) => (
                  <li key={l.name} className="rounded-full border border-line px-3 py-1 font-mono text-sm">
                    {l.name} · {l.count}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <ol className="relative space-y-6 border-l-2 border-line pl-8">
          {eras.map((e) => {
            const meta = ERA_META[e.era];
            const top = p.repos.filter((r) => r.era === e.era).sort(rankRepos).slice(0, 3);
            return (
              <li key={e.era} className="relative">
                <span className="absolute -left-[41px] top-1 h-5 w-5 rounded-full" style={{ background: meta.color }} aria-hidden="true" />
                <div className="font-mono text-sm" style={{ color: meta.color }}>
                  {e.firstYear === e.lastYear ? e.firstYear : `${e.firstYear}–${e.lastYear}`} · {e.count} projects
                </div>
                <h2 className="text-2xl font-extrabold">{meta.label}</h2>
                <p className="text-muted">{meta.blurb}</p>
                <ul className="mt-1 text-[15px]">
                  {top.map((r) => (
                    <li key={r.name}>
                      <a href={r.url} target="_blank" rel="noreferrer" className="hover:text-cyan [overflow-wrap:anywhere]">
                        {r.name} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

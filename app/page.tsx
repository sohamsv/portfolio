import { Constellation } from "@/components/Constellation";
import { EraList } from "@/components/EraList";
import { getPortfolio } from "@/lib/github";
import { toMapRepo } from "@/lib/types";

export default async function Home() {
  const p = await getPortfolio();
  const repos = p.repos.map(toMapRepo);
  const eraCount = p.eras.filter((e) => e.count > 0).length;
  const stats = [
    { value: String(p.total), label: "public projects" },
    { value: String(eraCount), label: "eras of work" },
    { value: p.firstYear === p.lastYear ? String(p.firstYear) : `${p.firstYear}–${String(p.lastYear).slice(2)}`, label: "building since" },
    { value: (p.languages[0]?.name ?? "—").replace("Jupyter Notebook", "Jupyter"), label: "most used language" },
  ];

  return (
    <>
      <section className="flex flex-col gap-5 px-[max(5vw,16px)] pt-2">
        <div className="flex flex-wrap items-end gap-x-10 gap-y-3">
          <h1 className="text-[clamp(36px,4.6vw,56px)] font-light leading-[1.02] tracking-[-0.03em]">
            My work, as a <span className="font-extrabold">map.</span>
          </h1>
          <p className="max-w-md text-[16px] leading-relaxed text-muted">
            Data analyst turned builder. Each planet is an era of my GitHub, each moon a project. Hover to read, click
            to open, or ask the agent.
          </p>
        </div>
        <dl className="grid max-w-3xl grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex min-w-0 flex-col-reverse border-t border-line pt-2">
              <dt className="text-[13px] text-muted">{s.label}</dt>
              <dd className="truncate font-mono text-xl font-bold text-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {p.error && (
        <p className="mx-[max(5vw,16px)] mt-6 rounded-xl border border-web/50 px-4 py-3 text-web">
          GitHub couldn&apos;t be reached just now, so projects are missing. Refresh in a minute.
        </p>
      )}

      <section className="hidden px-[max(3vw,16px)] md:block" style={{ height: "clamp(520px, calc(100svh - 300px), 860px)" }}>
        <Constellation repos={repos} />
      </section>

      <section className="px-[max(5vw,16px)] pt-6 md:hidden">
        <EraList repos={repos} eras={p.eras} />
      </section>
    </>
  );
}

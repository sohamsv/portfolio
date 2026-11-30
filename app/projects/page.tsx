import type { Metadata } from "next";
import { ArchiveTable } from "@/components/ArchiveTable";
import { getPortfolio } from "@/lib/github";
import { toMapRepo } from "@/lib/types";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const p = await getPortfolio();
  return (
    <section className="px-[max(5vw,16px)] pt-4">
      <h1 className="text-[clamp(32px,4vw,48px)] font-extrabold tracking-[-0.02em]">All {p.total} projects</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Everything public on my GitHub, sorted into eras automatically. New repos appear here on their own.
      </p>
      <ArchiveTable repos={p.repos.map(toMapRepo)} />
    </section>
  );
}

import { ERAS, type CategorizedRepo, type Era, type EraSummary, type Repo } from "./types";

export const ERA_META: Record<Era, { label: string; color: string; blurb: string }> = {
  web: { label: "Web", color: "#ff7a59", blurb: "Websites, Django apps and an Android app." },
  ml: { label: "Machine learning", color: "#ffd23f", blurb: "Classification, regression, clustering and deep learning." },
  analytics: { label: "Analytics", color: "#38c6a8", blurb: "Dashboards, funnels and analysis on real data." },
  agents: { label: "AI agents", color: "#ff5fb0", blurb: "Agents that answer, look things up and act." },
};

/** Add a GitHub topic like `era-ml` to a repo to force its era. */
const TOPIC_ERA: Record<string, Era> = {
  "era-web": "web",
  "era-ml": "ml",
  "era-analytics": "analytics",
  "era-agents": "agents",
};

/** Checked in order; the first era with a matching keyword wins. */
const KEYWORDS: [Era, string[]][] = [
  ["agents", ["agent", "agents", "llm", "gemini", "gpt", "chatbot", "rag", "langchain", "openai", "claude"]],
  [
    "ml",
    [
      "prediction", "predict", "classification", "classifier", "detection", "regression", "clustering",
      "k means", "kmeans", "segmentation", "neural", "tensorflow", "keras", "deep learning",
      "machine learning", "sentiment", "nlp", "fuzzy", "cifar", "knn", "svm", "random forest",
    ],
  ],
  [
    "analytics",
    [
      "ga4", "power bi", "powerbi", "dashboard", "funnel", "analytics", "analysis", "sql", "excel",
      "bigquery", "tableau", "eda", "insights",
    ],
  ],
  [
    "web",
    [
      "django", "html", "css", "website", "web", "bootstrap", "react", "nextjs", "android", "portfolio",
      "cv", "game", "login", "registration", "webflow",
    ],
  ],
];

function normalize(text: string): string {
  return ` ${text.toLowerCase().replace(/[-_./&()]+/g, " ").replace(/\s+/g, " ")} `;
}

function yearOf(iso: string): number {
  return new Date(iso).getUTCFullYear();
}

/** Fallback when no topic or keyword decides: roughly when each era happened. */
export function eraForYear(year: number): Era {
  if (year <= 2022) return "web";
  if (year === 2023) return "ml";
  if (year <= 2025) return "analytics";
  return "agents";
}

export function categorize(repo: Repo): CategorizedRepo {
  const year = yearOf(repo.createdAt);
  const featured = repo.topics.includes("featured");

  for (const topic of repo.topics) {
    const era = TOPIC_ERA[topic];
    if (era) return { ...repo, era, featured, year, reason: "topic" };
  }

  const text = normalize(`${repo.name} ${repo.description ?? ""} ${repo.topics.join(" ")}`);
  for (const [era, words] of KEYWORDS) {
    if (words.some((w) => text.includes(` ${w} `))) {
      return { ...repo, era, featured, year, reason: "keyword" };
    }
  }

  if (repo.language === "HTML" || repo.language === "CSS") {
    return { ...repo, era: "web", featured, year, reason: "keyword" };
  }

  return { ...repo, era: eraForYear(year), featured, year, reason: "year" };
}

/** Featured first, then most stars, then most recently pushed. */
export function rankRepos(
  a: Pick<CategorizedRepo, "featured" | "stars" | "pushedAt">,
  b: Pick<CategorizedRepo, "featured" | "stars" | "pushedAt">,
): number {
  if (a.featured !== b.featured) return a.featured ? -1 : 1;
  if (a.stars !== b.stars) return b.stars - a.stars;
  return Date.parse(b.pushedAt) - Date.parse(a.pushedAt);
}

export function summarizeEras(repos: CategorizedRepo[]): EraSummary[] {
  return ERAS.map((era) => {
    const years = repos.filter((r) => r.era === era).map((r) => r.year);
    return {
      era,
      count: years.length,
      firstYear: years.length ? Math.min(...years) : null,
      lastYear: years.length ? Math.max(...years) : null,
    };
  });
}

export function topLanguages(repos: CategorizedRepo[], limit = 6): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const r of repos) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

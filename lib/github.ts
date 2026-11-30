import { cacheLife, cacheTag } from "next/cache";
import { categorize, summarizeEras, topLanguages } from "./categorize";
import type { Portfolio, Profile, Repo } from "./types";

export const USERNAME = process.env.GITHUB_USERNAME || "sohamsv";
export const REPOS_TAG = "repos";

/** Repos never shown: the profile README repo and this site's own repo. */
const HIDDEN = new Set([USERNAME.toLowerCase(), "portfolio"]);

function headers(): HeadersInit {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function gh<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GitHub ${res.status} on ${path}`);
  return res.json() as Promise<T>;
}

interface GhRepo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  fork: boolean;
  archived: boolean;
  created_at: string;
  pushed_at: string;
}

interface GhUser {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
}

async function fetchRepos(): Promise<Repo[]> {
  const all: GhRepo[] = [];
  for (let page = 1; page <= 5; page++) {
    const batch = await gh<GhRepo[]>(`/users/${USERNAME}/repos?per_page=100&page=${page}&sort=updated`);
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all
    .filter((r) => !r.fork && !HIDDEN.has(r.name.toLowerCase()))
    .map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      homepage: r.homepage || null,
      language: r.language,
      topics: r.topics ?? [],
      stars: r.stargazers_count,
      fork: r.fork,
      createdAt: r.created_at,
      pushedAt: r.pushed_at,
    }));
}

const FALLBACK_PROFILE: Profile = {
  login: USERNAME,
  name: "Soham Vaidya",
  bio: null,
  avatarUrl: "",
  htmlUrl: `https://github.com/${USERNAME}`,
};

/** Refreshed from GitHub at most every 10 minutes (12 API calls an hour, under the 60/hour anonymous limit); /api/revalidate refreshes it instantly. Throws on failure so errors are never cached. */
async function loadPortfolio(): Promise<Portfolio> {
  "use cache";
  cacheTag(REPOS_TAG);
  cacheLife({ stale: 300, revalidate: 600, expire: 86400 });
  const nowYear = new Date().getUTCFullYear();
  const [user, rawRepos] = await Promise.all([gh<GhUser>(`/users/${USERNAME}`), fetchRepos()]);
  const repos = rawRepos.map(categorize);
  const years = repos.map((r) => r.year);
  return {
    profile: {
      login: user.login,
      name: user.name || FALLBACK_PROFILE.name,
      bio: user.bio,
      avatarUrl: user.avatar_url,
      htmlUrl: user.html_url,
    },
    repos,
    eras: summarizeEras(repos),
    total: repos.length,
    firstYear: years.length ? Math.min(...years) : nowYear,
    lastYear: years.length ? Math.max(...years) : nowYear,
    languages: topLanguages(repos),
  };
}

export async function getPortfolio(): Promise<Portfolio> {
  try {
    return await loadPortfolio();
  } catch (e) {
    const nowYear = new Date().getUTCFullYear();
    return {
      profile: FALLBACK_PROFILE,
      repos: [],
      eras: summarizeEras([]),
      total: 0,
      firstYear: nowYear,
      lastYear: nowYear,
      languages: [],
      error: e instanceof Error ? e.message : "GitHub unavailable",
    };
  }
}

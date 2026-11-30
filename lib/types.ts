export type Era = "web" | "ml" | "analytics" | "agents";

export const ERAS: Era[] = ["web", "ml", "analytics", "agents"];

export interface Repo {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  fork: boolean;
  createdAt: string;
  pushedAt: string;
}

export interface CategorizedRepo extends Repo {
  era: Era;
  featured: boolean;
  year: number;
  /** Why this era was chosen: "topic", "keyword" or "year". Useful when debugging categories. */
  reason: "topic" | "keyword" | "year";
}

export interface EraSummary {
  era: Era;
  count: number;
  firstYear: number | null;
  lastYear: number | null;
}

export interface Profile {
  login: string;
  name: string;
  bio: string | null;
  avatarUrl: string;
  htmlUrl: string;
}

export interface Portfolio {
  profile: Profile;
  repos: CategorizedRepo[];
  eras: EraSummary[];
  total: number;
  firstYear: number;
  lastYear: number;
  languages: { name: string; count: number }[];
  /** Set when GitHub could not be reached; the page shows a notice instead of crashing. */
  error?: string;
}

/** The slice of a repo the browser needs for the map and archive. */
export type MapRepo = Pick<
  CategorizedRepo,
  "name" | "url" | "description" | "language" | "era" | "year" | "featured" | "stars" | "pushedAt" | "topics"
>;

export function toMapRepo(r: CategorizedRepo): MapRepo {
  return {
    name: r.name,
    url: r.url,
    description: r.description,
    language: r.language,
    era: r.era,
    year: r.year,
    featured: r.featured,
    stars: r.stars,
    pushedAt: r.pushedAt,
    topics: r.topics,
  };
}

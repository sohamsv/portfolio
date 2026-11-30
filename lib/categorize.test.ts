import { describe, expect, it } from "vitest";
import { categorize, eraForYear, rankRepos, summarizeEras } from "./categorize";
import type { Repo } from "./types";

function repo(over: Partial<Repo>): Repo {
  return {
    name: "x",
    description: null,
    url: "https://github.com/sohamsv/x",
    homepage: null,
    language: "Python",
    topics: [],
    stars: 0,
    fork: false,
    createdAt: "2023-06-01T00:00:00Z",
    pushedAt: "2023-06-01T00:00:00Z",
    ...over,
  };
}

describe("categorize", () => {
  it("lets a topic override everything", () => {
    const r = categorize(repo({ name: "Brain-Tumor-Detection", topics: ["era-agents"] }));
    expect(r.era).toBe("agents");
    expect(r.reason).toBe("topic");
  });

  it("matches keywords in names", () => {
    expect(categorize(repo({ name: "pulsefit-support-agent" })).era).toBe("agents");
    expect(categorize(repo({ name: "GA4-E-Commerce-Funnel-Analysis" })).era).toBe("analytics");
    expect(categorize(repo({ name: "Breast-Cancer-Prediction-using-Logistic-Regression-and-SVM" })).era).toBe("ml");
    expect(categorize(repo({ name: "Login-and-Registration-using-Django-and-Mysql" })).era).toBe("web");
  });

  it("prefers ML over analytics when both appear", () => {
    const r = categorize(repo({ name: "Trending-Youtube-Video-Likes-Prediction-Sentiment-Analysis" }));
    expect(r.era).toBe("ml");
  });

  it("does not match keywords inside other words", () => {
    // "cv" must not match "cvs"; "web" must not match "webhook"
    const r = categorize(repo({ name: "webhook-cvs-tool", createdAt: "2026-01-01T00:00:00Z" }));
    expect(r.reason).toBe("year");
    expect(r.era).toBe("agents");
  });

  it("falls back to the created year", () => {
    expect(eraForYear(2021)).toBe("web");
    expect(eraForYear(2023)).toBe("ml");
    expect(eraForYear(2025)).toBe("analytics");
    expect(eraForYear(2027)).toBe("agents");
  });

  it("marks featured repos and ranks them first", () => {
    const a = categorize(repo({ name: "a", stars: 10 }));
    const b = categorize(repo({ name: "b", topics: ["featured"] }));
    expect([a, b].sort(rankRepos)[0].name).toBe("b");
  });

  it("counts eras", () => {
    const repos = [
      categorize(repo({ name: "TinDog", language: "HTML", createdAt: "2022-02-01T00:00:00Z" })),
      categorize(repo({ name: "x-agent", createdAt: "2026-01-01T00:00:00Z" })),
    ];
    const web = summarizeEras(repos).find((e) => e.era === "web")!;
    expect(web.count).toBe(1);
    expect(web.firstYear).toBe(2022);
  });
});

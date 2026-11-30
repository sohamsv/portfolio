import { describe, expect, it } from "vitest";
import { layoutMap } from "./mapLayout";
import type { Era, MapRepo } from "./types";

function repos(era: Era, n: number, name: string): MapRepo[] {
  return Array.from({ length: n }, (_, i) => ({
    name: `${name}-${i}-with-a-fairly-long-repository-name`,
    url: "https://github.com/x",
    description: null,
    language: null,
    era,
    year: 2023,
    featured: false,
    stars: 0,
    pushedAt: `2023-01-${String(i + 1).padStart(2, "0")}T00:00:00Z`,
    topics: [],
  }));
}

const DATA = [...repos("web", 12, "w"), ...repos("ml", 17, "m"), ...repos("analytics", 16, "a"), ...repos("agents", 3, "g")];

describe("layoutMap", () => {
  for (const [w, h, reserve] of [
    [1380, 600, true],
    [980, 560, false],
    [594, 520, false],
    [586, 520, false],
    [560, 500, false],
    [760, 520, true],
  ] as const) {
    it(`gives every era at least one moon at ${w}x${h}${reserve ? " with launcher corner" : ""}`, () => {
      const { moons } = layoutMap(DATA, w, h, w < 1000 ? 4 : 6, reserve);
      for (const era of ["web", "ml", "analytics", "agents"] as Era[]) {
        expect(moons.filter((m) => m.planet === era).length, `${era} moons`).toBeGreaterThan(0);
      }
    });
  }

  it("keeps every moon inside the map", () => {
    const { moons } = layoutMap(DATA, 1000, 560);
    for (const m of moons) {
      expect(m.x).toBeGreaterThanOrEqual(0);
      expect(m.x).toBeLessThanOrEqual(1000);
      expect(m.y).toBeGreaterThanOrEqual(0);
      expect(m.y).toBeLessThanOrEqual(560);
    }
  });
});

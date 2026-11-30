import { ERA_META, rankRepos } from "./categorize";
import { ERAS, type Era, type MapRepo } from "./types";

export interface PlanetNode {
  era: Era;
  x: number;
  y: number;
  r: number;
  count: number;
}

export interface MoonNode {
  repo: MapRepo;
  x: number;
  y: number;
  planet: Era;
  label: string;
  /** Label position relative to the moon, and its alignment. Labels point away from their planet. */
  lx: number;
  ly: number;
  anchor: "start" | "middle" | "end";
}

export interface MapLayout {
  center: { x: number; y: number };
  planets: PlanetNode[];
  moons: MoonNode[];
}

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Where each era sits, as a fraction of the map box. Analytics stays clear of the bottom-right corner. */
const ANCHORS: Record<Era, [number, number]> = {
  ml: [0.26, 0.3],
  agents: [0.74, 0.28],
  web: [0.24, 0.72],
  analytics: [0.64, 0.72],
};

/** Square kept empty in the bottom-right corner for the chat launcher. */
export const RESERVED = 140;
const CHAR_W = 7.5; // average width of a 13px Manrope character
const PAD = 8;

export function shortName(name: string, max = 22): string {
  const clean = name.replace(/[-_]+/g, " ");
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

function overlaps(a: Box, b: Box): boolean {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
}

function grow(b: Box, by: number): Box {
  return { x0: b.x0 - by, y0: b.y0 - by, x1: b.x1 + by, y1: b.y1 + by };
}

/** Place the label on the side of the moon facing away from its planet. */
function placeLabel(x: number, y: number, angle: number, text: string) {
  const w = text.length * CHAR_W;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  if (c > 0.35) return { lx: 13, ly: 4, anchor: "start" as const, box: { x0: x + 9, y0: y - 9, x1: x + 13 + w, y1: y + 9 } };
  if (c < -0.35) return { lx: -13, ly: 4, anchor: "end" as const, box: { x0: x - 13 - w, y0: y - 9, x1: x - 9, y1: y + 9 } };
  const below = s >= 0;
  const ly = below ? 24 : -14;
  return {
    lx: 0,
    ly,
    anchor: "middle" as const,
    box: { x0: x - w / 2, y0: y + ly - 12, x1: x + w / 2, y1: y + ly + 4 },
  };
}

/** `reserveCorner`: keep the bottom-right corner empty for the chat launcher (not needed while the chat is open). */
export function layoutMap(repos: MapRepo[], width: number, height: number, moonsPerEra = 6, reserveCorner = true): MapLayout {
  const center = { x: width * 0.5, y: height * 0.5 };
  const ring = Math.max(80, Math.min(140, Math.min(width, height) * 0.19));
  const reserved: Box = { x0: width - RESERVED - 40, y0: height - RESERVED, x1: width, y1: height };

  const maxChars = width < 700 ? 15 : width < 900 ? 18 : 22;

  const planets: PlanetNode[] = ERAS.map((era) => {
    const count = repos.filter((r) => r.era === era).length;
    const [fx, fy] = ANCHORS[era];
    return { era, x: width * fx, y: height * fy, count, r: Math.min(42, 16 + 5 * Math.sqrt(count)) };
  });

  // Everything already on the map: centre, planets with their name labels, then each placed moon.
  const taken: Box[] = [
    { x0: center.x - 46, y0: center.y - 46, x1: center.x + 46, y1: center.y + 46 },
    ...(reserveCorner ? [reserved] : []),
    ...planets.map((p) => {
      const half = Math.max(p.r, (ERA_META[p.era].label.length * 9) / 2);
      return { x0: p.x - half, y0: p.y - p.r, x1: p.x + half, y1: p.y + p.r + 26 };
    }),
  ];
  const fits = (b: Box) => b.x0 >= PAD && b.x1 <= width - PAD && b.y0 >= PAD && b.y1 <= height - PAD;

  const moons: MoonNode[] = [];
  for (const p of planets) {
    const shown = repos
      .filter((r) => r.era === p.era)
      .sort(rankRepos)
      .slice(0, moonsPerEra);
    const away = Math.atan2(p.y - center.y, p.x - center.x);
    const step = (Math.PI * 2) / Math.max(shown.length, 1);

    shown.forEach((repo, i) => {
      const label = shortName(repo.name, maxChars);
      const base = away + (i - (shown.length - 1) / 2) * step;
      let best: MoonNode | null = null;
      let bestBox: Box | null = null;
      // Try angles around the base (alternating sides) and two ring sizes; keep the first clean spot.
      search: for (const r of [ring, ring * 1.3, ring * 0.8]) {
        for (let k = 0; k < 36; k++) {
          const offset = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 18);
          const angle = base + offset;
          const x = p.x + Math.cos(angle) * r;
          const y = p.y + Math.sin(angle) * r;
          const pl = placeLabel(x, y, angle, label);
          const dot: Box = { x0: x - 9, y0: y - 9, x1: x + 9, y1: y + 9 };
          const all: Box = {
            x0: Math.min(dot.x0, pl.box.x0),
            y0: Math.min(dot.y0, pl.box.y0),
            x1: Math.max(dot.x1, pl.box.x1),
            y1: Math.max(dot.y1, pl.box.y1),
          };
          if (fits(all) && !taken.some((t) => overlaps(grow(all, 6), t))) {
            best = { repo, x, y, planet: p.era, label, lx: pl.lx, ly: pl.ly, anchor: pl.anchor };
            bestBox = all;
            break search;
          }
        }
      }
      // No clean spot (a crowded era on a small screen): leave this moon off; it is still in the archive.
      if (best && bestBox) {
        moons.push(best);
        taken.push(bestBox);
      }
    });
  }

  return { center, planets, moons };
}

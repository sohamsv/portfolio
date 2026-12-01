import { ImageResponse } from "next/og";
import { ERA_META } from "@/lib/categorize";
import { getPortfolio } from "@/lib/github";

// LinkedIn's recommended link-preview size (also fine for X, Slack, WhatsApp).
export const size = { width: 1200, height: 627 };
export const contentType = "image/png";
export const alt = "Soham Vaidya: data, ML and AI agent projects drawn as a constellation map";

/** Planet positions in the right half, and the directions (degrees, 0 = right, 90 = down) their moons point. */
const SPOTS = {
  ml: { x: 770, y: 170, moons: [200, 245, 290] },
  agents: { x: 1060, y: 165, moons: [250, 300, 345] },
  web: { x: 760, y: 450, moons: [145, 190, 235] },
  analytics: { x: 1030, y: 420, moons: [285, 330, 15] },
} as const;
const CORE = { x: 905, y: 305 };

/** Manrope from Google Fonts as TTF (the image renderer can't read woff2). Falls back to the default font. */
async function manrope(weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Manrope:wght@${weight}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function Image() {
  const [p, regular, bold] = await Promise.all([getPortfolio(), manrope(500), manrope(800)]);
  const fonts = [
    ...(regular ? [{ name: "Manrope", data: regular, weight: 500 as const, style: "normal" as const }] : []),
    ...(bold ? [{ name: "Manrope", data: bold, weight: 800 as const, style: "normal" as const }] : []),
  ];
  const span = p.firstYear === p.lastYear ? `${p.firstYear}` : `${p.firstYear}–${String(p.lastYear).slice(2)}`;
  const planets = p.eras.map((e) => ({
    ...e,
    ...SPOTS[e.era],
    r: Math.min(64, 26 + 7 * Math.sqrt(e.count)),
    color: ERA_META[e.era].color,
    label: ERA_META[e.era].label,
  }));

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#050816", color: "#e9ecff", position: "relative", fontFamily: "Manrope" }}>
        {/* Soft glow behind the map */}
        <div
          style={{
            position: "absolute",
            left: 640,
            top: 40,
            width: 560,
            height: 560,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(123,108,255,0.35) 0%, rgba(123,108,255,0) 70%)",
          }}
        />

        {/* Lines from the core to each planet, plus a few moons */}
        <svg width="1200" height="627" style={{ position: "absolute", left: 0, top: 0 }}>
          {planets.map((pl) => (
            <line key={pl.era} x1={CORE.x} y1={CORE.y} x2={pl.x} y2={pl.y} stroke="#2c3360" strokeWidth="3" />
          ))}
          {planets.map((pl) =>
            pl.moons.map((deg, i) => {
              const a = (deg * Math.PI) / 180;
              const mx = pl.x + Math.cos(a) * (pl.r + 44);
              const my = pl.y + Math.sin(a) * (pl.r + 44);
              return (
                <g key={`${pl.era}-${i}`}>
                  <line x1={pl.x} y1={pl.y} x2={mx} y2={my} stroke="#2c3360" strokeWidth="2" />
                  <circle cx={mx} cy={my} r="8" fill="#8a93c8" />
                </g>
              );
            }),
          )}
          <circle cx={CORE.x} cy={CORE.y} r="46" fill="#7b6cff" />
        </svg>

        {/* Planets with their counts */}
        {planets.map((pl) => (
          <div
            key={pl.era}
            style={{
              position: "absolute",
              left: pl.x - pl.r,
              top: pl.y - pl.r,
              width: pl.r * 2,
              height: pl.r * 2,
              borderRadius: 9999,
              background: pl.color,
              color: "#050816",
              fontSize: 30,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {pl.count}
          </div>
        ))}
        {planets.map((pl) => (
          <div
            key={`${pl.era}-label`}
            style={{
              position: "absolute",
              left: pl.x - 120,
              top: pl.y + pl.r + 10,
              width: 240,
              display: "flex",
              justifyContent: "center",
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 1,
              color: pl.color,
              textTransform: "uppercase",
            }}
          >
            {pl.label}
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            left: CORE.x - 46,
            top: CORE.y - 46,
            width: 92,
            height: 92,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 19,
            fontWeight: 800,
            color: "white",
          }}
        >
          Ask me
        </div>

        {/* Text block */}
        <div style={{ position: "absolute", left: 72, top: 70, width: 560, display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 26, color: "#9ef0ff", fontWeight: 700 }}>Data analyst · ML · AI agents</div>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, marginTop: 18 }}>Soham Vaidya</div>
          <div style={{ fontSize: 32, color: "#aab3e0", lineHeight: 1.3, marginTop: 22 }}>
            My GitHub as a live map. Ask the AI agent anything about my work.
          </div>
        </div>

        <div style={{ position: "absolute", left: 72, bottom: 64, display: "flex", gap: 44 }}>
          {[
            [String(p.total), "projects"],
            [String(p.eras.filter((e) => e.count > 0).length), "eras"],
            [span, "building since"],
          ].map(([v, l]) => (
            <div key={l} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 44, fontWeight: 800, color: "white" }}>{v}</div>
              <div style={{ fontSize: 20, color: "#aab3e0" }}>{l}</div>
            </div>
          ))}
        </div>

        <div style={{ position: "absolute", right: 56, bottom: 40, fontSize: 24, color: "#9ef0ff", fontWeight: 700 }}>
          sohamvaidya.vercel.app
        </div>
      </div>
    ),
    fonts.length ? { ...size, fonts } : size,
  );
}

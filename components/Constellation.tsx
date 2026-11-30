"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ERA_META } from "@/lib/categorize";
import { layoutMap, type MoonNode } from "@/lib/mapLayout";
import type { MapRepo } from "@/lib/types";
import { useChat } from "./ChatContext";

export function Constellation({ repos }: { repos: MapRepo[] }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState<MoonNode | null>(null);
  const { highlights, open, setOpen } = useChat();
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(
    () => (size.w ? layoutMap(repos, size.w, size.h, size.w < 1000 ? 4 : 6, !open) : null),
    [repos, size.w, size.h, open],
  );

  const lit = new Set(highlights);
  const litEras = new Set(repos.filter((r) => lit.has(r.name)).map((r) => r.era));
  const move = { duration: reduce ? 0 : 0.45, ease: "easeInOut" as const };

  return (
    <div ref={boxRef} className="relative h-full w-full">
      {layout && (
        <svg width={size.w} height={size.h} className="absolute inset-0" role="img" aria-label="Map of Soham's projects grouped into four eras">
          <defs>
            <radialGradient id="core-glow">
              <stop offset="0%" stopColor="#7b6cff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#7b6cff" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g stroke="#2c3360" strokeWidth={1.5}>
            {layout.planets.map((p) => (
              <motion.line key={`l-${p.era}`} initial={false} animate={{ x1: layout.center.x, y1: layout.center.y, x2: p.x, y2: p.y }} transition={move} />
            ))}
            {layout.moons.map((m) => {
              const p = layout.planets.find((pl) => pl.era === m.planet)!;
              return (
                <motion.line
                  key={`ml-${m.repo.name}`}
                  initial={false}
                  animate={{ x1: p.x, y1: p.y, x2: m.x, y2: m.y }}
                  transition={move}
                  stroke={lit.has(m.repo.name) ? ERA_META[m.planet].color : undefined}
                />
              );
            })}
          </g>

          {/* Centre: opens the chat */}
          <motion.g initial={false} animate={{ x: layout.center.x, y: layout.center.y }} transition={move}>
            <circle r={80} fill="url(#core-glow)" />
            <a
              href="#chat"
              onClick={(e) => {
                e.preventDefault();
                setOpen(true);
              }}
              aria-label="Ask the portfolio agent"
            >
              <motion.circle
                r={38}
                fill="#7b6cff"
                initial={{ scale: reduce ? 1 : 0 }}
                animate={{ scale: reduce ? 1 : [1, 1.06, 1] }}
                transition={reduce ? { duration: 0 } : { duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="cursor-pointer"
              />
              <text y={5} textAnchor="middle" className="pointer-events-none fill-white text-[14px] font-extrabold">
                Ask me
              </text>
            </a>
          </motion.g>

          {layout.planets.map((p, i) => {
            const meta = ERA_META[p.era];
            return (
              <motion.g key={p.era} initial={false} animate={{ x: p.x, y: p.y }} transition={move}>
                <Link href={`/projects?era=${p.era}`} aria-label={`${meta.label}: ${p.count} projects`}>
                  {litEras.has(p.era) && <circle r={p.r + 10} fill="none" stroke="#9ef0ff" strokeWidth={2} />}
                  <motion.circle
                    r={p.r}
                    fill={meta.color}
                    initial={reduce ? false : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.1 + i * 0.08 }}
                    className="cursor-pointer"
                  />
                  <text y={p.r + 20} textAnchor="middle" className="map-label text-[14px] font-extrabold uppercase tracking-wide" fill={meta.color}>
                    {meta.label}
                  </text>
                  <text y={5} textAnchor="middle" className="pointer-events-none text-[14px] font-extrabold" fill="#050816">
                    {p.count}
                  </text>
                </Link>
              </motion.g>
            );
          })}

          {layout.moons.map((m, i) => {
            const on = lit.has(m.repo.name);
            return (
              <motion.g key={m.repo.name} initial={false} animate={{ x: m.x, y: m.y }} transition={move}>
                <a
                  href={m.repo.url}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={() => setHover(m)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(m)}
                  onBlur={() => setHover(null)}
                >
                  {on && <circle r={15} fill="none" stroke="#9ef0ff" strokeWidth={2} />}
                  <motion.circle
                    r={on ? 9 : 7}
                    fill={on ? "#9ef0ff" : "#8a93c8"}
                    initial={reduce ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.4 + i * 0.03 }}
                    className="cursor-pointer"
                  />
                  <text
                    x={m.lx}
                    y={m.ly}
                    textAnchor={m.anchor}
                    className="map-label text-[13px]"
                    fill={on ? "#ffffff" : "#aab3e0"}
                    fontWeight={on ? 800 : 500}
                  >
                    {m.label}
                  </text>
                </a>
              </motion.g>
            );
          })}
        </svg>
      )}

      {hover && (
        <div
          className="pointer-events-none absolute z-10 w-64 rounded-xl border border-line bg-panel/95 p-3 text-sm shadow-xl"
          style={{
            left: Math.min(Math.max(hover.x - 128, 8), size.w - 264),
            top: hover.y + (hover.y > size.h / 2 ? -130 : 40),
          }}
        >
          <div className="font-extrabold text-ink">{hover.repo.name}</div>
          {hover.repo.description && <p className="mt-1 text-muted">{hover.repo.description}</p>}
          <div className="mt-2 font-mono text-xs text-cyan">
            {[hover.repo.language, hover.repo.year].filter(Boolean).join(" · ")}
          </div>
        </div>
      )}
    </div>
  );
}

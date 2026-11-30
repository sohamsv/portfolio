"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChatLauncher, ChatPanel } from "./ChatWidget";

const NAV = [
  { href: "/", label: "Map" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
];

/**
 * Page frame: content on the left, chat panel on the right.
 * On desktop the panel takes real width in the flex row, so opening it shrinks the content
 * (and the map re-lays itself out) instead of covering anything.
 */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="flex min-h-svh">
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-4 px-[max(5vw,16px)] py-5">
            <Link href="/" className="text-lg font-extrabold tracking-tight">
              Soham Vaidya
            </Link>
            <nav aria-label="Main" className="flex flex-wrap gap-x-6 gap-y-1 text-[15px] font-medium text-muted">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="hover:text-cyan">
                  {n.label}
                </Link>
              ))}
              <a href="https://github.com/sohamsv" className="hover:text-cyan" target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            </nav>
          </header>
          <main className="flex min-w-0 flex-1 flex-col">{children}</main>
          <footer className="px-[max(5vw,16px)] py-6 text-sm text-muted">
            Projects load live from GitHub. Built with Next.js, Tailwind and Framer Motion.
          </footer>
        </div>
        <ChatPanel />
      </div>
      <ChatLauncher />
    </>
  );
}

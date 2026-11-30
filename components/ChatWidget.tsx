"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useChat } from "./ChatContext";

const PANEL_WIDTH = 400;
const SUGGESTIONS = ["What's your newest work?", "Show me analytics projects", "What are your skills?", "Why hire Soham?"];

const DESKTOP = "(min-width: 768px)";

function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(DESKTOP);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    () => window.matchMedia(DESKTOP).matches,
    () => false,
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A1.5 1.5 0 0 1 4 14.5z" />
      <path d="M9 9.5h6M9 12.5h4" strokeLinecap="round" />
    </svg>
  );
}

/** The small glowing circle, bottom-right. Hidden while the panel is open. */
export function ChatLauncher() {
  const { open, setOpen, launcherRef } = useChat();
  const [hint, setHint] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    try {
      if (!localStorage.getItem("chat-hint-seen")) {
        localStorage.setItem("chat-hint-seen", "1");
        const show = setTimeout(() => setHint(true), 1200);
        const hide = setTimeout(() => setHint(false), 7200);
        return () => {
          clearTimeout(show);
          clearTimeout(hide);
        };
      }
    } catch {
      /* storage blocked: skip the hint */
    }
  }, []);

  return (
    <AnimatePresence>
      {!open && (
        <motion.div
          className="fixed z-40 flex items-center gap-3"
          style={{
            right: "max(24px, env(safe-area-inset-right))",
            bottom: "max(24px, env(safe-area-inset-bottom))",
          }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        >
          {hint && (
            <span className="rounded-full border border-line bg-panel px-3 py-1.5 text-sm text-ink shadow-lg">
              Ask me about my work
            </span>
          )}
          <button
            ref={launcherRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open the portfolio chat"
            className="grid h-[60px] w-[60px] place-items-center rounded-full bg-violet text-white shadow-[0_0_0_6px_rgba(123,108,255,.22),0_10px_30px_rgba(0,0,0,.5)] transition-transform hover:scale-105"
          >
            <SparkIcon />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ChatBody({ onClose }: { onClose: () => void }) {
  const { messages, pending, send } = useChat();
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = input;
    setInput("");
    void send(text);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <div className="font-extrabold">Ask my portfolio</div>
          <div className="text-xs text-muted">AI agent · answers from my live GitHub</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-line hover:text-ink"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-4" aria-live="polite">
        {messages.length === 0 && (
          <p className="text-[15px] leading-relaxed text-muted">
            Hi! Ask me anything about Soham&apos;s projects, skills or experience. Projects I mention light up on the map.
          </p>
        )}
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-violet px-4 py-2.5 text-[15px] text-white">
              {m.text}
            </div>
          ) : (
            <div key={i} className="max-w-[92%] space-y-2">
              <div
                className={`rounded-2xl rounded-bl-sm px-4 py-2.5 text-[15px] leading-relaxed ${
                  m.error ? "border border-web/60 text-web" : "bg-line/70 text-ink"
                }`}
              >
                {m.text}
              </div>
              {m.links && m.links.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {m.links.map((l) => (
                    <a
                      key={l.name}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-cyan/60 px-3 py-1 text-[13px] text-cyan hover:bg-cyan hover:text-space"
                    >
                      {l.name} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          ),
        )}
        {pending && (
          <div className="w-16 rounded-2xl rounded-bl-sm bg-line/70 px-4 py-3" aria-label="Agent is typing">
            <span className="inline-block animate-pulse tracking-[.3em]">···</span>
          </div>
        )}
      </div>

      <div className="border-t border-line px-5 py-4">
        {messages.length === 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void send(s)}
                className="rounded-full border border-line px-3 py-1.5 text-[13px] text-muted hover:border-cyan hover:text-cyan"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <form onSubmit={submit} className="flex items-center gap-2 rounded-full border border-line bg-space py-1.5 pl-4 pr-1.5">
          <label htmlFor="chat-input" className="sr-only">
            Your question
          </label>
          <input
            id="chat-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
            placeholder="Ask about a project or skill"
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={pending || !input.trim()}
            className="rounded-full bg-cyan px-4 py-2 text-sm font-extrabold text-space disabled:opacity-40"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

/**
 * Desktop: an aside in the page's flex row whose width animates 0 → 400px, so it pushes the
 * content (and the map) aside rather than covering it. Phones: a bottom sheet.
 */
export function ChatPanel() {
  const { open, setOpen, launcherRef } = useChat();
  const desktop = useIsDesktop();
  const reduce = useReducedMotion();
  const duration = reduce ? 0 : 0.3;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const close = () => {
    setOpen(false);
    setTimeout(() => launcherRef.current?.focus(), 50);
  };

  if (desktop) {
    return (
      <motion.aside
        aria-label="Portfolio chat"
        aria-hidden={!open}
        initial={false}
        animate={{ width: open ? PANEL_WIDTH : 0 }}
        transition={{ duration, ease: "easeInOut" }}
        className="sticky top-0 h-svh shrink-0 overflow-hidden border-l border-line bg-panel"
        style={{ borderLeftWidth: open ? 1 : 0 }}
      >
        <div style={{ width: PANEL_WIDTH }} className="h-full">
          {open && <ChatBody onClose={close} />}
        </div>
      </motion.aside>
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration }}
            onClick={close}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio chat"
            className="fixed inset-x-0 bottom-0 z-50 h-[85svh] rounded-t-3xl border-t border-line bg-panel pb-[env(safe-area-inset-bottom)]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration, ease: "easeOut" }}
          >
            <ChatBody onClose={close} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

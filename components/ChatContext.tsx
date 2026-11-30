"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

export interface ChatLink {
  name: string;
  url: string;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  links?: ChatLink[];
  error?: boolean;
}

interface ChatState {
  open: boolean;
  setOpen: (open: boolean) => void;
  messages: ChatMessage[];
  pending: boolean;
  send: (text: string) => Promise<void>;
  /** Repo names the agent last pointed at; the map makes them glow. */
  highlights: string[];
  launcherRef: React.RefObject<HTMLButtonElement | null>;
}

const ChatCtx = createContext<ChatState | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [highlights, setHighlights] = useState<string[]>([]);
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, 500);
      if (!text || pending) return;
      const history: ChatMessage[] = [...messages.filter((m) => !m.error), { role: "user", text }];
      setMessages((m) => [...m, { role: "user", text }]);
      setPending(true);
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.slice(-10).map(({ role, text }) => ({ role, text })) }),
        });
        const data = (await res.json()) as { answer?: string; highlight?: ChatLink[]; error?: string };
        if (!res.ok || !data.answer) throw new Error(data.error || "The agent is unavailable right now.");
        const links = data.highlight ?? [];
        setHighlights(links.map((l) => l.name));
        setMessages((m) => [...m, { role: "model", text: data.answer!, links }]);
      } catch (e) {
        setMessages((m) => [
          ...m,
          { role: "model", text: e instanceof Error ? e.message : "Something went wrong.", error: true },
        ]);
      } finally {
        setPending(false);
      }
    },
    [messages, pending],
  );

  const value = useMemo(
    () => ({ open, setOpen, messages, pending, send, highlights, launcherRef }),
    [open, messages, pending, send, highlights],
  );
  return <ChatCtx.Provider value={value}>{children}</ChatCtx.Provider>;
}

export function useChat(): ChatState {
  const ctx = useContext(ChatCtx);
  if (!ctx) throw new Error("useChat must be used inside ChatProvider");
  return ctx;
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatBDT } from "@/lib/format";
import Img from "./site/Img";

interface PackageCard {
  _id: string;
  name: string;
  pricePerPerson: number;
  minGuests: number;
  image?: string;
  category?: string;
  estimatedTotal?: number;
}
interface Message {
  role: "user" | "assistant";
  content: string;
  packages?: PackageCard[];
  error?: boolean;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL!;
const SUGGESTIONS = [
  "Wedding for 80 guests, budget 40,000 BDT",
  "Office lunch for 30 people under 400 per person",
  "How does payment work?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I am CaterPro Assistant. Tell me your event type, guest count, budget and food preferences, and I will suggest matching packages.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    const history = messages
      .filter((m) => !m.error)
      .slice(1) // skip the greeting
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
    setMessages((m) => [...m, { role: "user", content: message }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.errors?.[0]?.message ?? data?.message ?? "Something went wrong");
      setMessages((m) => [...m, { role: "assistant", content: data.reply, packages: data.packages }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", error: true, content: `Sorry, I could not answer just now. ${(e as Error).message}. Please try again.` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-pomegranate px-5 py-3 font-semibold text-paper shadow-lg transition hover:bg-[#5f1822]"
          aria-label="Open CaterPro Assistant"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          Ask CaterPro
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="CaterPro Assistant"
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          className="fixed bottom-0 right-0 z-50 flex h-[85vh] w-full flex-col overflow-hidden border border-parchment bg-paper shadow-2xl sm:bottom-5 sm:right-5 sm:h-[34rem] sm:w-96 sm:rounded-[var(--radius-card)]"
        >
          <header className="flex items-center justify-between bg-pomegranate px-4 py-3 text-paper">
            <div>
              <p className="font-serif text-lg font-semibold">CaterPro Assistant</p>
              <p className="text-xs text-paper/80">Package ideas from real menus</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded p-1 text-xl leading-none hover:bg-white/10">×</button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" role="log" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className="max-w-[88%] space-y-2">
                  <div
                    className={`whitespace-pre-line rounded-[var(--radius-card)] px-3 py-2 text-sm ${
                      m.role === "user" ? "bg-cardamom text-paper" : m.error ? "bg-pomegranate/10 text-pomegranate" : "bg-linen"
                    }`}
                  >
                    {m.content}
                  </div>
                  {m.packages?.map((p) => (
                    <Link
                      key={p._id}
                      href={`/packages/${p._id}`}
                      className="flex gap-3 rounded-[var(--radius-card)] border border-parchment bg-white p-2 transition hover:border-pomegranate"
                    >
                      {p.image && <Img src={p.image} alt="" className="h-16 w-20 shrink-0 rounded object-cover" />}
                      <span className="min-w-0 text-sm">
                        <span className="block truncate font-semibold">{p.name}</span>
                        <span className="block text-pomegranate">{formatBDT(p.pricePerPerson)} per person</span>
                        <span className="block text-xs text-ink/60">
                          Min {p.minGuests} guests{p.estimatedTotal ? ` · about ${formatBDT(p.estimatedTotal)}` : ""}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-[var(--radius-card)] bg-linen px-3 py-2 text-sm text-ink/60" aria-live="polite">Thinking...</div>
              </div>
            )}
            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-parchment bg-white px-3 py-1 text-xs hover:bg-linen">{s}</button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 border-t border-parchment bg-linen p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Describe your event..."
              className="field"
              aria-label="Your message"
            />
            <button className="btn-primary shrink-0" disabled={loading || input.trim().length < 2}>Send</button>
          </form>
        </div>
      )}
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { clientApi } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";

interface Notification {
  _id: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  bookingId?: string;
}

export default function NotificationBell({ bookingsPath }: { bookingsPath: string }) {
  const router = useRouter();
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const lastUnread = useRef<number | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await clientApi<{ data: Notification[]; unreadCount: number }>("/notifications?limit=15");
      setItems(res.data);
      setUnread(res.unreadCount);
      // Toast when something new arrives after the first load
      if (lastUnread.current !== null && res.unreadCount > lastUnread.current) {
        const latest = res.data.find((n) => !n.isRead);
        if (latest) toast.info(latest.message);
      }
      lastUnread.current = res.unreadCount;
    } catch {
      /* the bell stays quiet if the API is unreachable */
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), 30000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    const close = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  async function openItem(n: Notification) {
    setOpen(false);
    if (!n.isRead) {
      await clientApi(`/notifications/${n._id}/read`, { method: "PATCH" }).catch(() => {});
      load();
    }
    if (n.bookingId) router.push(`${bookingsPath}/${n.bookingId}`);
  }

  async function markAll() {
    await clientApi("/notifications/read-all", { method: "PATCH" }).catch(() => {});
    load();
  }

  return (
    <div className="relative" ref={box}>
      <button
        className="btn-outline relative px-3 py-2"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-pomegranate px-1 text-[11px] font-bold text-paper">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-w-[90vw] rounded-[var(--radius-card)] border border-parchment bg-paper shadow-xl">
          <div className="flex items-center justify-between border-b border-parchment px-3 py-2">
            <p className="text-sm font-semibold">Notifications</p>
            {unread > 0 && <button className="text-xs text-pomegranate underline" onClick={markAll}>Mark all read</button>}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {items.length === 0 && <li className="p-4 text-center text-sm text-ink/60">You are all caught up.</li>}
            {items.map((n) => (
              <li key={n._id}>
                <button
                  onClick={() => openItem(n)}
                  className={`w-full border-b border-parchment px-3 py-2 text-left text-sm last:border-0 hover:bg-linen ${n.isRead ? "text-ink/60" : "font-medium"}`}
                >
                  {n.message}
                  <span className="mt-0.5 block text-xs font-normal text-ink/50">{formatDateTime(n.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

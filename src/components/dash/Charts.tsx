import { formatBDT } from "@/lib/format";

export function Panel({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-[var(--radius-card)] border border-parchment bg-white p-5 ${className}`}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** Vertical bars, one per month. Accessible: values are also listed as text for screen readers. */
export function MonthlyBars({ data, money = true }: { data: { label: string; amount: number; count: number }[]; money?: boolean }) {
  const max = Math.max(...data.map((d) => d.amount), 1);
  const total = data.reduce((a, d) => a + d.amount, 0);
  if (total === 0) return <p className="py-8 text-center text-sm text-ink/60">No verified payments in the last {data.length} months yet.</p>;
  return (
    <div>
      <div className="flex h-44 items-end gap-3" role="img" aria-label={`Monthly totals: ${data.map((d) => `${d.label} ${money ? formatBDT(d.amount) : d.amount}`).join(", ")}`}>
        {data.map((d) => (
          <div key={d.label} className="flex h-full flex-1 flex-col justify-end text-center">
            <span className="mb-1 text-[11px] text-ink/70">{d.amount ? (money ? formatBDT(d.amount) : d.amount) : ""}</span>
            <div
              className="w-full rounded-t bg-pomegranate transition-all"
              style={{ height: `${d.amount ? Math.max((d.amount / max) * 100, 4) : 0}%` }}
              title={`${d.label}: ${money ? formatBDT(d.amount) : d.amount} (${d.count} payments)`}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3">
        {data.map((d) => <span key={d.label} className="flex-1 text-center text-xs text-ink/60">{d.label}</span>)}
      </div>
    </div>
  );
}

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-saffron",
  Confirmed: "bg-cardamom/60",
  Preparation: "bg-cardamom/75",
  "In Progress": "bg-cardamom/90",
  Completed: "bg-cardamom",
  Rejected: "bg-pomegranate/70",
  Cancelled: "bg-ink/30",
};

/** One stacked bar plus a legend with counts. */
export function StatusDistribution({ data }: { data: Record<string, number> }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  if (!total) return <p className="py-6 text-center text-sm text-ink/60">No bookings yet.</p>;
  return (
    <div>
      <div className="flex h-4 overflow-hidden rounded-full bg-linen" role="img" aria-label={Object.entries(data).map(([k, v]) => `${k} ${v}`).join(", ")}>
        {Object.entries(data).filter(([, n]) => n > 0).map(([k, n]) => (
          <div key={k} className={STATUS_COLORS[k]} style={{ width: `${(n / total) * 100}%` }} title={`${k}: ${n}`} />
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {Object.entries(data).map(([k, n]) => (
          <li key={k} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2"><span className={`h-3 w-3 rounded-sm ${STATUS_COLORS[k]}`} />{k}</span>
            <span className="font-semibold">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal bars for rankings such as popular packages. */
export function RankList({ rows, unit = "bookings" }: { rows: { name: string; value: number; sub?: string }[]; unit?: string }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  if (!rows.length) return <p className="py-6 text-center text-sm text-ink/60">Nothing to rank yet.</p>;
  return (
    <ol className="space-y-3">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="flex justify-between gap-2 text-sm">
            <span className="truncate font-medium">{r.name}</span>
            <span className="shrink-0 text-ink/70">{r.value} {r.value === 1 ? unit.replace(/s$/, "") : unit}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-linen">
            <div className="h-2 rounded-full bg-cardamom" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
          {r.sub && <p className="mt-0.5 text-xs text-ink/55">{r.sub}</p>}
        </li>
      ))}
    </ol>
  );
}

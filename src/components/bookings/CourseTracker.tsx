import type { BookingStatus, PaymentStatus } from "@/lib/types";

// The booking status drawn as a meal sequence.
const STEPS = ["Requested", "Reserved", "Preparing", "Serving", "Served", "Settled"] as const;
const INDEX: Partial<Record<BookingStatus, number>> = {
  Pending: 0,
  Confirmed: 1,
  Preparation: 2,
  "In Progress": 3,
  Completed: 4,
};

export default function CourseTracker({ status, payment }: { status: BookingStatus; payment: PaymentStatus }) {
  if (status === "Rejected" || status === "Cancelled") {
    return (
      <ol className="flex items-center gap-3" aria-label={`Booking ${status.toLowerCase()}`}>
        <li className="flex items-center gap-2 text-sm text-ink/60">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cardamom text-paper">✓</span>
          Requested
        </li>
        <span className="h-px w-10 bg-parchment" />
        <li className="flex items-center gap-2 text-sm font-semibold text-pomegranate">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pomegranate text-paper">✕</span>
          <span className="line-through decoration-2">{status === "Rejected" ? "Declined" : "Cancelled"}</span>
        </li>
      </ol>
    );
  }

  const base = INDEX[status] ?? 0;
  const current = payment === "Paid" && status === "Completed" ? 5 : base;
  const allDone = payment === "Paid" && status === "Completed";

  return (
    <ol className="grid grid-cols-3 gap-y-4 sm:grid-cols-6" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const done = i < current || (allDone && i === 5);
        const active = i === current && !allDone;
        return (
          <li key={label} className="relative flex flex-col items-center text-center" aria-current={active ? "step" : undefined}>
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-1/2 top-4 hidden h-0.5 w-full sm:block ${i <= current ? "bg-cardamom" : "bg-parchment"}`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors duration-500 ${
                done
                  ? "border-cardamom bg-cardamom text-paper"
                  : active
                    ? "border-saffron bg-saffron text-ink ring-4 ring-saffron/30"
                    : "border-parchment bg-paper text-ink/40"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            <span className={`mt-2 text-xs font-medium ${done || active ? "text-ink" : "text-ink/45"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

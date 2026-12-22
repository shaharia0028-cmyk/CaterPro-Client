import Link from "next/link";
import { formatBDT } from "@/lib/format";

export default function AwaitingBanner({
  count,
  amount,
  href,
  who,
}: {
  count: number;
  amount: number;
  href: string;
  who: "customer" | "other";
}) {
  if (!count) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-saffron bg-saffron/15 p-4">
      <p className="text-sm">
        <strong>{count} completed {count === 1 ? "event is" : "events are"} awaiting payment</strong> ({formatBDT(amount)})
        {who === "customer" ? ". Pay now to finish your booking." : "."}
      </p>
      <Link href={href} className="btn-primary">{who === "customer" ? "Pay now" : "View"}</Link>
    </div>
  );
}

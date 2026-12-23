import Link from "next/link";

const STATUSES = ["Pending", "Confirmed", "Preparation", "In Progress", "Completed", "Rejected", "Cancelled"];

export default function BookingFilters({
  basePath,
  status,
  awaitingPayment,
  flagged,
  showAwaiting = true,
  showFlagged = false,
  children,
}: {
  children?: React.ReactNode;
  basePath: string;
  status?: string;
  awaitingPayment?: string;
  flagged?: string;
  showAwaiting?: boolean;
  showFlagged?: boolean;
}) {
  return (
    <form action={basePath} className="mb-4 flex flex-wrap items-center gap-3">
      <select name="status" defaultValue={status ?? ""} className="field w-auto" aria-label="Filter by status">
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      {children}
      {showAwaiting && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="awaitingPayment" value="true" defaultChecked={awaitingPayment === "true"} />
          Awaiting payment
        </label>
      )}
      {showFlagged && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="flagged" value="true" defaultChecked={flagged === "true"} />
          Flagged only
        </label>
      )}
      <button className="btn-primary">Filter</button>
      <Link href={basePath} className="btn-outline">Clear</Link>
    </form>
  );
}

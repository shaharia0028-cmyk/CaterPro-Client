import Link from "next/link";
import Pagination from "@/components/Pagination";
import { PaymentBadge } from "@/components/bookings/StatusBadge";
import { serverApi } from "@/lib/api";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import type { BookingListItem, PaymentItem, Pagination as PageInfo } from "@/lib/types";

type Role = "customer" | "manager" | "admin";
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const STATUSES = ["Paid", "Pending", "Failed", "Refunded"];

export default async function PaymentsList({
  role,
  basePath,
  searchParams,
}: {
  role: Role;
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const status = first(searchParams.status);
  const page = Number(first(searchParams.page)) || 1;
  const qs = new URLSearchParams({ page: String(page) });
  if (status) qs.set("status", status);

  let result: { data: PaymentItem[]; pagination: PageInfo; summary: { paidTotal: number; paidCount: number } } | null = null;
  let error = "";
  try {
    result = await serverApi(`${role === "admin" ? "/admin/transactions" : "/payments/history"}?${qs}`);
  } catch (e) {
    error = (e as Error).message;
  }

  // Managers also see completed events that are still unpaid.
  let awaiting: { total: { count: number; amount: number }; rows: BookingListItem[] } | null = null;
  if (role === "manager") {
    try {
      const [dash, list] = await Promise.all([
        serverApi<{ data: { stats: { awaitingPayment: { count: number; amount: number } } } }>("/dashboard/manager"),
        serverApi<{ data: BookingListItem[] }>("/bookings?awaitingPayment=true&limit=50"),
      ]);
      awaiting = { total: dash.data.stats.awaitingPayment, rows: list.data };
    } catch {
      awaiting = null;
    }
  }

  const title = role === "admin" ? "Transactions" : "Payments";
  const bookingsBase = `/dashboard/${role}/bookings`;

  return (
    <section className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-semibold">{title}</h1>

      {result && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-parchment bg-linen p-4">
            <p className="text-xs uppercase tracking-wide text-ink/60">{role === "customer" ? "Total paid" : "Total received"}</p>
            <p className="font-serif text-3xl font-semibold text-pomegranate">{formatBDT(result.summary.paidTotal)}</p>
            <p className="text-xs text-ink/60">Verified payments only</p>
          </div>
          <div className="rounded-[var(--radius-card)] border border-parchment bg-linen p-4">
            <p className="text-xs uppercase tracking-wide text-ink/60">Successful transactions</p>
            <p className="font-serif text-3xl font-semibold text-cardamom">{result.summary.paidCount}</p>
          </div>
        </div>
      )}

      {awaiting && awaiting.total.count > 0 && (
        <div className="mt-4 rounded-[var(--radius-card)] border border-saffron bg-saffron/15 p-4 text-sm">
          <p className="font-semibold">
            Awaiting payment: {formatBDT(awaiting.total.amount)} from {awaiting.total.count} completed {awaiting.total.count === 1 ? "event" : "events"}
          </p>
          <ul className="mt-2 space-y-1">
            {awaiting.rows.map((b) => (
              <li key={b._id} className="flex flex-wrap justify-between gap-2">
                <Link href={`${bookingsBase}/${b._id}`} className="text-pomegranate underline">
                  {b.packageSnapshot.name} · {b.customer?.name ?? "-"} · {formatDate(b.eventDate)}
                </Link>
                <span>{formatBDT(b.totalAmount)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form action={basePath} className="my-4 flex flex-wrap gap-2">
        <select name="status" defaultValue={status ?? ""} className="field w-auto" aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="btn-primary">Filter</button>
        <Link href={basePath} className="btn-outline">Clear</Link>
      </form>

      {error ? (
        <p role="alert" className="rounded-[var(--radius-card)] bg-pomegranate/10 p-4 text-sm text-pomegranate">{error}</p>
      ) : result && result.data.length ? (
        <>
          <div className="overflow-x-auto rounded-[var(--radius-card)] border border-parchment bg-white">
            <table className="stack w-full text-left text-sm">
              <thead className="bg-linen text-xs uppercase tracking-wide text-ink/70">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Booking</th>
                  {role !== "customer" && <th className="px-4 py-3">Customer</th>}
                  {role === "admin" && <th className="px-4 py-3">Caterer</th>}
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Transaction</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((p) => (
                  <tr key={p._id} className="border-t border-parchment align-top">
                    <td data-label="Date" className="px-4 py-3 whitespace-nowrap">{formatDateTime(p.paidAt ?? p.createdAt)}</td>
                    <td data-label="Booking" className="px-4 py-3">
                      <Link href={`${bookingsBase}/${p.bookingId}`} className="font-medium text-pomegranate underline">
                        {p.booking?.packageSnapshot?.name ?? "Booking"}
                      </Link>
                      {p.booking?.eventDate && <div className="text-xs text-ink/60">Event {formatDate(p.booking.eventDate)}</div>}
                    </td>
                    {role !== "customer" && <td data-label="Customer" className="px-4 py-3">{p.customer?.name ?? "-"}</td>}
                    {role === "admin" && <td data-label="Caterer" className="px-4 py-3">{p.manager?.businessName ?? p.manager?.name ?? "-"}</td>}
                    <td data-label="Amount" className="px-4 py-3 whitespace-nowrap">{formatBDT(p.amount)}</td>
                    <td data-label="Method" className="px-4 py-3">{p.gateway === "sslcommerz" ? "SSLCommerz" : p.gateway}</td>
                    <td data-label="Transaction" className="px-4 py-3 font-mono text-xs">
                      {p.transactionId}
                      <details className="mt-1 font-sans">
                        <summary className="cursor-pointer text-pomegranate">View details</summary>
                        <p>Method: {p.gateway}</p>
                        <p>Amount: {formatBDT(p.amount)}</p>
                        <p>Status: {p.status}</p>
                        <p>Created: {formatDateTime(p.createdAt)}</p>
                        {p.paidAt && <p>Paid: {formatDateTime(p.paidAt)}</p>}
                        {p.customer?.email && <p>Email: {p.customer.email}</p>}
                      </details>
                    </td>
                    <td data-label="Status" className="px-4 py-3">
                      <PaymentBadge status={p.status} />
                      {p.note && <div className="mt-1 max-w-[16rem] text-xs text-ink/60">{p.note}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination basePath={basePath} params={{ status }} page={result.pagination.page} totalPages={result.pagination.totalPages} />
        </>
      ) : (
        <div className="rounded-[var(--radius-card)] border border-dashed border-parchment p-12 text-center text-ink/60">
          No payments yet. They will appear here once an event is completed and paid.
        </div>
      )}
    </section>
  );
}

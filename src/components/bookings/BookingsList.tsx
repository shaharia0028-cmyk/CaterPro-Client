import Link from "next/link";
import Pagination from "@/components/Pagination";
import { serverApi } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { BookingListItem, Pagination as PageInfo } from "@/lib/types";
import AdminFilters from "./AdminFilters";
import BookingFilters from "./BookingFilters";
import { BookingBadge, PaymentBadge } from "./StatusBadge";

type Role = "customer" | "manager" | "admin";
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function BookingsList({
  role,
  basePath,
  searchParams,
}: {
  role: Role;
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const status = first(searchParams.status);
  const awaitingPayment = first(searchParams.awaitingPayment);
  const flagged = first(searchParams.flagged);
  const page = Number(first(searchParams.page)) || 1;

  const qs = new URLSearchParams({ page: String(page) });
  if (status) qs.set("status", status);
  if (awaitingPayment) qs.set("awaitingPayment", awaitingPayment);
  if (flagged) qs.set("flagged", flagged);
  const extra: Record<string, string | undefined> = {};
  if (role === "admin") {
    for (const key of ["customer", "managerId", "date", "paymentStatus"]) {
      extra[key] = first(searchParams[key]);
      if (extra[key]) qs.set(key, extra[key]!);
    }
  }

  const endpoint = role === "admin" ? "/admin/bookings" : "/bookings";
  let result: { data: BookingListItem[]; pagination: PageInfo } | null = null;
  let error = "";
  try {
    result = await serverApi(`${endpoint}?${qs}`);
  } catch (e) {
    error = (e as Error).message;
  }

  const title = role === "customer" ? "My bookings" : role === "manager" ? "Booking requests" : "All bookings";

  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          {result && <p className="text-sm text-ink/60">{result.pagination.total} total</p>}
        </div>
        {role === "customer" && <Link href="/packages" className="btn-primary">Browse packages</Link>}
      </div>

      <BookingFilters
        basePath={basePath}
        status={status}
        awaitingPayment={awaitingPayment}
        flagged={flagged}
        showAwaiting={role !== "admin"}
        showFlagged={role === "admin"}
      >
        {role === "admin" && <AdminFilters values={extra} />}
      </BookingFilters>

      {error ? (
        <p role="alert" className="rounded-[var(--radius-card)] bg-pomegranate/10 p-4 text-sm text-pomegranate">{error}</p>
      ) : result && result.data.length ? (
        <>
          <div className="overflow-x-auto rounded-[var(--radius-card)] border border-parchment bg-white">
            <table className="stack w-full text-left text-sm">
              <thead className="bg-linen text-xs uppercase tracking-wide text-ink/70">
                <tr>
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Event date</th>
                  <th className="px-4 py-3">Guests</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">{role === "customer" ? "Caterer" : "Customer"}</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {result.data.map((b) => (
                  <tr key={b._id} className="border-t border-parchment align-top">
                    <td data-label="Package" className="px-4 py-3 font-medium">
                      {b.packageSnapshot.name}
                      {b.flagged && <span className="ml-2 rounded bg-pomegranate/15 px-1.5 py-0.5 text-[10px] font-semibold text-pomegranate">FLAGGED</span>}
                      <div className="text-xs font-normal text-ink/60">{b.eventType}</div>
                    </td>
                    <td data-label="Event date" className="px-4 py-3 whitespace-nowrap">{formatDate(b.eventDate)}</td>
                    <td data-label="Guests" className="px-4 py-3">{b.guestCount}</td>
                    <td data-label="Total" className="px-4 py-3 whitespace-nowrap">{formatBDT(b.totalAmount)}</td>
                    <td data-label={role === "customer" ? "Caterer" : "Customer"} className="px-4 py-3">
                      {role === "customer" ? (b.manager?.businessName ?? b.manager?.name ?? "-") : (b.customer?.name ?? "-")}
                    </td>
                    <td data-label="Status" className="px-4 py-3"><BookingBadge status={b.bookingStatus} /></td>
                    <td data-label="Payment" className="px-4 py-3"><PaymentBadge status={b.paymentStatus} /></td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`${basePath}/${b._id}`} className="font-semibold text-pomegranate underline">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            basePath={basePath}
            params={{ ...extra, status, awaitingPayment, flagged }}
            page={result.pagination.page}
            totalPages={result.pagination.totalPages}
          />
        </>
      ) : (
        <div className="rounded-[var(--radius-card)] border border-dashed border-parchment p-12 text-center">
          <h2 className="text-2xl font-semibold">No bookings here yet</h2>
          <p className="mt-1 text-ink/60">
            {role === "customer" ? "Pick a package and send your first request." : "New requests will appear in this list."}
          </p>
          {role === "customer" && <Link href="/packages" className="btn-primary mt-5">Browse packages</Link>}
        </div>
      )}
    </section>
  );
}

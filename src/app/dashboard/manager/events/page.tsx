import Link from "next/link";
import { serverApi } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { requireRole } from "@/lib/session";
import type { BookingListItem, Pagination } from "@/lib/types";

const GROUPS = [
  { title: "Ongoing", statuses: ["Preparation", "In Progress"] },
  { title: "Upcoming", statuses: ["Confirmed"] },
  { title: "Completed", statuses: ["Completed"] },
];

export default async function EventsPage() {
  await requireRole("manager");
  const bookings: BookingListItem[] = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await serverApi<{ data: BookingListItem[]; pagination: Pagination }>(`/bookings?limit=50&page=${page}`);
    bookings.push(...res.data);
    pages = res.pagination.totalPages;
  }

  return (
    <section className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-semibold">Confirmed events</h1>
      {GROUPS.map((g) => {
        const events = bookings.filter((b) => g.statuses.includes(b.bookingStatus));
        return (
          <div key={g.title} className="mt-6">
            <h2 className="text-xl font-semibold">{g.title} ({events.length})</h2>
            {events.length === 0 ? (
              <p className="mt-2 text-sm text-ink/60">No {g.title.toLowerCase()} events.</p>
            ) : (
              <ul className="mt-3 grid gap-3 md:grid-cols-2">
                {events.map((b) => (
                  <li key={b._id} className="rounded-[var(--radius-card)] border border-parchment bg-white p-4 text-sm">
                    <p className="font-semibold">{b.packageSnapshot.name} · {b.bookingStatus}</p>
                    <p className="mt-1">{formatDate(b.eventDate)} · {b.location}</p>
                    <p>{b.customer?.name ?? "Customer"} · {b.guestCount} guests · {formatBDT(b.totalAmount)}</p>
                    <Link href={`/dashboard/manager/bookings/${b._id}`} className="mt-2 inline-block font-semibold text-pomegranate underline">View and update</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}

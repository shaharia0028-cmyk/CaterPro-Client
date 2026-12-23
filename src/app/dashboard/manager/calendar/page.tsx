import Link from "next/link";
import { serverApi } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { requireRole } from "@/lib/session";
import type { BookingListItem, Pagination } from "@/lib/types";

const CONFIRMED = ["Confirmed", "Preparation", "In Progress"];

async function getBookings() {
  const all: BookingListItem[] = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await serverApi<{ data: BookingListItem[]; pagination: Pagination }>(`/bookings?limit=50&page=${page}`);
    all.push(...res.data);
    pages = res.pagination.totalPages;
  }
  return all;
}

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requireRole("manager");
  const { month } = await searchParams;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  const current = /^\d{4}-(0[1-9]|1[0-2])$/.test(month ?? "") ? month! : today.slice(0, 7);
  const [year, mon] = current.split("-").map(Number);

  const events = (await getBookings())
    .filter((b) => CONFIRMED.includes(b.bookingStatus))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  const upcoming = events.filter((b) => b.eventDate.slice(0, 10) >= today);

  const blanks = new Date(Date.UTC(year, mon - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const shift = (n: number) => new Date(Date.UTC(year, mon - 1 + n, 1)).toISOString().slice(0, 7);
  const title = new Date(Date.UTC(year, mon - 1, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <div>
      <h1 className="text-3xl font-semibold">Event calendar</h1>
      <div className="mt-4 flex items-center justify-between gap-3">
        <Link href={`?month=${shift(-1)}`} className="btn-outline">Previous</Link>
        <h2 className="text-xl font-semibold">{title}</h2>
        <Link href={`?month=${shift(1)}`} className="btn-outline">Next</Link>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="grid min-w-[42rem] grid-cols-7 gap-1 text-sm">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="py-1 text-center font-semibold">{d}</div>
          ))}
          {Array.from({ length: blanks }, (_, i) => <div key={`blank-${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const date = `${current}-${String(i + 1).padStart(2, "0")}`;
            return (
              <div key={date} className={`min-h-24 rounded border p-1 ${date === today ? "border-saffron bg-saffron/15" : "border-parchment bg-white"}`}>
                <span className="text-xs text-ink/60">{i + 1}</span>
                {events.filter((b) => b.eventDate.slice(0, 10) === date).map((b) => (
                  <Link key={b._id} href={`/dashboard/manager/bookings/${b._id}`} className="mt-1 block truncate rounded bg-pomegranate px-1 py-0.5 text-xs text-paper" title={`${b.eventType} · ${b.packageSnapshot.name}`}>
                    {b.eventType} · {b.guestCount}
                  </Link>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <h2 className="mt-8 text-xl font-semibold">Upcoming schedule</h2>
      {upcoming.length === 0 ? (
        <p className="mt-2 text-sm text-ink/70">No upcoming confirmed events.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {upcoming.map((b) => (
            <li key={b._id}>
              <Link href={`/dashboard/manager/bookings/${b._id}`} className="block rounded border border-parchment bg-white p-3 text-sm hover:border-pomegranate">
                <strong>{formatDate(b.eventDate)}</strong> · {b.eventType} · {b.packageSnapshot.name} · {b.guestCount} guests · {b.location} ({b.bookingStatus})
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

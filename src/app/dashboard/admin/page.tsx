import type { Metadata } from "next";
import AwaitingBanner from "@/components/dash/AwaitingBanner";
import { MonthlyBars, Panel, RankList, StatusDistribution } from "@/components/dash/Charts";
import RecentBookings, { type RecentRow } from "@/components/dash/RecentBookings";
import Stat from "@/components/dash/Stat";
import { serverApi } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Admin overview" };

interface Month { label: string; amount: number; count: number }
interface Data {
  stats: {
    customers: number; managers: number; packages: number; bookings: number; completedEvents: number; verifiedRevenue: number;
    successfulTransactions: number; flaggedBookings: number; awaitingPayment: { count: number; amount: number };
  };
  statusDistribution: Record<string, number>;
  monthlyRevenue: Month[];
  popularPackages: { name: string; bookings: number }[];
  bookingsByManager: { name?: string; bookings: number; completed: number }[];
  recentBookings: RecentRow[];
}

export default async function AdminOverview() {
  await requireRole("admin");
  let d: Data;
  try {
    d = (await serverApi<{ data: Data }>("/dashboard/admin")).data;
  } catch (e) {
    return (
      <p role="alert" className="mx-auto max-w-3xl rounded-[var(--radius-card)] bg-pomegranate/10 p-4 text-sm text-pomegranate">
        Could not load your dashboard: {(e as Error).message}
      </p>
    );
  }

  const s = d.stats;
  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <h1 className="text-3xl font-semibold">Platform overview</h1>
      <AwaitingBanner count={s.awaitingPayment.count} amount={s.awaitingPayment.amount} href="/dashboard/admin/bookings?awaitingPayment=true" who="other" />
      {s.flaggedBookings > 0 && (
        <p className="rounded-[var(--radius-card)] border border-pomegranate/40 bg-pomegranate/10 p-4 text-sm text-pomegranate">
          <strong>{s.flaggedBookings} flagged {s.flaggedBookings === 1 ? "booking needs" : "bookings need"} attention.</strong>{" "}
          <a href="/dashboard/admin/bookings?flagged=true" className="underline">Review</a>
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Customers" value={s.customers} />
        <Stat label="Managers" value={s.managers} />
        <Stat label="Packages" value={s.packages} />
        <Stat label="Bookings" value={s.bookings} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Completed events" value={s.completedEvents} />
        <Stat label="Verified revenue" value={formatBDT(s.verifiedRevenue)} tone="money" hint="Paid transactions only" />
        <Stat label="Successful transactions" value={s.successfulTransactions} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Verified revenue, last 6 months"><MonthlyBars data={d.monthlyRevenue} /></Panel>
        <Panel title="Booking status"><StatusDistribution data={d.statusDistribution} /></Panel>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Bookings by manager">
          <RankList rows={d.bookingsByManager.map((m) => ({ name: m.name ?? "Unknown", value: m.bookings, sub: `${m.completed} completed` }))} />
        </Panel>
        <Panel title="Most popular packages">
          <RankList rows={d.popularPackages.map((p) => ({ name: p.name, value: p.bookings }))} />
        </Panel>
      </div>
      <Panel title="Recent bookings"><RecentBookings rows={d.recentBookings} role="admin" base="/dashboard/admin/bookings" /></Panel>
    </section>
  );
}

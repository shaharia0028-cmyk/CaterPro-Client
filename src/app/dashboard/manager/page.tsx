import type { Metadata } from "next";
import AwaitingBanner from "@/components/dash/AwaitingBanner";
import { MonthlyBars, Panel, RankList, StatusDistribution } from "@/components/dash/Charts";
import RecentBookings, { type RecentRow } from "@/components/dash/RecentBookings";
import Stat from "@/components/dash/Stat";
import { serverApi } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Manager overview" };

interface Month { label: string; amount: number; count: number }
interface Data {
  stats: {
    totalPackages: number; publishedPackages: number; bookingRequests: number; pendingRequests: number; confirmedBookings: number;
    completedEvents: number; receivedRevenue: number; successfulTransactions: number; awaitingPayment: { count: number; amount: number };
  };
  statusDistribution: Record<string, number>;
  monthlyRevenue: Month[];
  popularPackages: { name: string; bookings: number; guests: number }[];
  recentBookings: RecentRow[];
}

export default async function ManagerOverview() {
  await requireRole("manager");
  let d: Data;
  try {
    d = (await serverApi<{ data: Data }>("/dashboard/manager")).data;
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
      <h1 className="text-3xl font-semibold">Manager overview</h1>
      <AwaitingBanner count={s.awaitingPayment.count} amount={s.awaitingPayment.amount} href="/dashboard/manager/bookings?awaitingPayment=true" who="other" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Packages" value={s.totalPackages} hint={`${s.publishedPackages} published`} />
        <Stat label="Booking requests" value={s.bookingRequests} hint={`${s.pendingRequests} waiting for you`} />
        <Stat label="Confirmed and active" value={s.confirmedBookings} />
        <Stat label="Completed events" value={s.completedEvents} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label="Revenue received" value={formatBDT(s.receivedRevenue)} hint="Verified payments only" tone="money" />
        <Stat label="Successful transactions" value={s.successfulTransactions} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Revenue, last 6 months"><MonthlyBars data={d.monthlyRevenue} /></Panel>
        <Panel title="Booking status"><StatusDistribution data={d.statusDistribution} /></Panel>
      </div>
      <Panel title="Most popular packages">
        <RankList rows={d.popularPackages.map((p) => ({ name: p.name, value: p.bookings, sub: `${p.guests} guests in total` }))} />
      </Panel>
      <Panel title="Recent requests"><RecentBookings rows={d.recentBookings} role="manager" base="/dashboard/manager/bookings" /></Panel>
    </section>
  );
}

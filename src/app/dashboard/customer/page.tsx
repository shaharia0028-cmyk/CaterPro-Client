import type { Metadata } from "next";
import AwaitingBanner from "@/components/dash/AwaitingBanner";
import { MonthlyBars, Panel, RankList, StatusDistribution } from "@/components/dash/Charts";
import RecentBookings, { type RecentRow } from "@/components/dash/RecentBookings";
import Stat from "@/components/dash/Stat";
import { serverApi } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Customer overview" };

interface Month { label: string; amount: number; count: number }
interface Data {
  stats: { totalBookings: number; pending: number; confirmed: number; completed: number; totalPaid: number; awaitingPayment: { count: number; amount: number } };
  statusDistribution: Record<string, number>;
  monthlySpending: Month[];
  recentBookings: RecentRow[];
}

export default async function CustomerOverview() {
  await requireRole("customer");
  let d: Data;
  try {
    d = (await serverApi<{ data: Data }>("/dashboard/customer")).data;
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
      <h1 className="text-3xl font-semibold">Welcome back</h1>
      <AwaitingBanner count={s.awaitingPayment.count} amount={s.awaitingPayment.amount} href="/dashboard/customer/bookings?awaitingPayment=true" who="customer" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total bookings" value={s.totalBookings} />
        <Stat label="Pending requests" value={s.pending} />
        <Stat label="Confirmed and active" value={s.confirmed} />
        <Stat label="Completed events" value={s.completed} />
      </div>
      <Stat label="Total amount paid" value={formatBDT(s.totalPaid)} hint="Verified payments only" tone="money" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Booking status"><StatusDistribution data={d.statusDistribution} /></Panel>
        <Panel title="Spending, last 6 months"><MonthlyBars data={d.monthlySpending} /></Panel>
      </div>
      <Panel title="Recent bookings"><RecentBookings rows={d.recentBookings} role="customer" base="/dashboard/customer/bookings" /></Panel>
    </section>
  );
}

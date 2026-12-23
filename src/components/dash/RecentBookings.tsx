import Link from "next/link";
import { BookingBadge, PaymentBadge } from "@/components/bookings/StatusBadge";
import { formatBDT, formatDate } from "@/lib/format";
import type { BookingStatus, PaymentStatus } from "@/lib/types";

export interface RecentRow {
  _id: string;
  packageSnapshot: { name: string };
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  customer?: { name?: string };
  manager?: { name?: string; businessName?: string };
}

export default function RecentBookings({ rows, role, base }: { rows: RecentRow[]; role: "customer" | "manager" | "admin"; base: string }) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-ink/60">No bookings yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="stack w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-ink/60">
          <tr>
            <th className="py-2 pr-3">Package</th>
            <th className="py-2 pr-3">Date</th>
            <th className="py-2 pr-3">{role === "customer" ? "Caterer" : "Customer"}</th>
            <th className="py-2 pr-3">Total</th>
            <th className="py-2 pr-3">Status</th>
            <th className="py-2 pr-3">Payment</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b._id} className="border-t border-parchment">
              <td data-label="Package" className="py-2 pr-3 font-medium">{b.packageSnapshot.name}</td>
              <td data-label="Date" className="py-2 pr-3 whitespace-nowrap">{formatDate(b.eventDate)}</td>
              <td data-label={role === "customer" ? "Caterer" : "Customer"} className="py-2 pr-3">{role === "customer" ? (b.manager?.businessName ?? b.manager?.name ?? "-") : (b.customer?.name ?? "-")}</td>
              <td data-label="Total" className="py-2 pr-3 whitespace-nowrap">{formatBDT(b.totalAmount)}</td>
              <td data-label="Status" className="py-2 pr-3"><BookingBadge status={b.bookingStatus} /></td>
              <td data-label="Payment" className="py-2 pr-3"><PaymentBadge status={b.paymentStatus} /></td>
              <td className="py-2 text-right"><Link href={`${base}/${b._id}`} className="font-semibold text-pomegranate underline">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

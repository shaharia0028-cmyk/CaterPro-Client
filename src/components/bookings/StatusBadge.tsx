import type { BookingStatus, PaymentStatus } from "@/lib/types";

const BOOKING: Record<BookingStatus, string> = {
  Pending: "bg-saffron/25 text-[#7a5600]",
  Confirmed: "bg-cardamom/15 text-cardamom",
  Preparation: "bg-cardamom/15 text-cardamom",
  "In Progress": "bg-cardamom/25 text-cardamom",
  Completed: "bg-cardamom text-paper",
  Rejected: "bg-pomegranate/15 text-pomegranate",
  Cancelled: "bg-ink/10 text-ink/70",
};
const PAYMENT: Record<PaymentStatus, string> = {
  Unpaid: "bg-ink/10 text-ink/70",
  Pending: "bg-saffron/25 text-[#7a5600]",
  Paid: "bg-cardamom text-paper",
  Failed: "bg-pomegranate/15 text-pomegranate",
  Refunded: "bg-ink/10 text-ink/70",
};

export function BookingBadge({ status }: { status: BookingStatus }) {
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${BOOKING[status]}`}>{status}</span>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${PAYMENT[status]}`}>{status}</span>;
}

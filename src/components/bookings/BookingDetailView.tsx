import Link from "next/link";
import { notFound } from "next/navigation";
import { serverApi } from "@/lib/api";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import { ApiError } from "@/lib/public-api";
import { FOOD_CATEGORIES, type BookingDetail } from "@/lib/types";
import PayButton from "@/components/PayButton";
import ReviewForm from "@/components/ReviewForm";
import Stars from "@/components/Stars";
import { AdminActions, CustomerActions, ManagerActions, ReportIssue } from "./BookingActions";
import CourseTracker from "./CourseTracker";
import QuotationButton from "./QuotationButton";
import { BookingBadge, PaymentBadge } from "./StatusBadge";

type Role = "customer" | "manager" | "admin";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-parchment py-2 text-sm last:border-0">
      <dt className="text-ink/60">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export default async function BookingDetailView({ role, id, backHref }: { role: Role; id: string; backHref: string }) {
  let b: BookingDetail;
  try {
    b = (await serverApi<{ data: BookingDetail }>(`/bookings/${id}`)).data;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) notFound();
    throw e;
  }

  const groups = FOOD_CATEGORIES.map((cat) => ({
    cat,
    items: b.packageSnapshot.menuItems.filter((m) => m.foodCategory === cat),
  })).filter((g) => g.items.length);

  return (
    <section className="mx-auto max-w-4xl">
      <Link href={backHref} className="text-sm text-pomegranate underline">Back to bookings</Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">{b.packageSnapshot.name}</h1>
          <p className="text-sm text-ink/60">Booking #{b._id.slice(-6).toUpperCase()} · requested {formatDate(b.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <BookingBadge status={b.bookingStatus} />
          <PaymentBadge status={b.paymentStatus} />
        </div>
      </div>

      <div className="mt-6 rounded-[var(--radius-card)] border border-parchment bg-white p-5">
        <CourseTracker status={b.bookingStatus} payment={b.paymentStatus} />
      </div>

      {b.bookingStatus === "Rejected" && b.rejectionReason && (
        <p className="mt-4 rounded-[var(--radius-card)] bg-pomegranate/10 p-4 text-sm text-pomegranate">
          <strong>Declined:</strong> {b.rejectionReason}
        </p>
      )}
      {b.bookingStatus === "Completed" && b.paymentStatus !== "Paid" && (
        <div className="mt-4 rounded-[var(--radius-card)] border border-saffron bg-saffron/15 p-4 text-sm">
          {role === "customer" ? (
            <>
              <p><strong>Your event is completed.</strong> Payment of {formatBDT(b.totalAmount)} is the final step.</p>
              {b.paymentStatus === "Pending" && <p className="mt-1 text-xs text-ink/70">A payment is in progress. If you closed the payment page, you can start again below.</p>}
              <div className="mt-3">
                <PayButton bookingId={b._id} amount={b.totalAmount} retry={b.paymentStatus === "Failed" || b.paymentStatus === "Pending"} />
              </div>
            </>
          ) : (
            <p><strong>Awaiting payment.</strong> The customer can now pay {formatBDT(b.totalAmount)}.</p>
          )}
        </div>
      )}
      {role !== "customer" && b.dateConflicts > 0 && ["Pending", "Confirmed"].includes(b.bookingStatus) && (
        <p role="alert" className="mt-4 rounded-[var(--radius-card)] border border-saffron bg-saffron/15 p-4 text-sm">
          <strong>Date clash:</strong> this caterer already has {b.dateConflicts} active {b.dateConflicts === 1 ? "booking" : "bookings"} on {formatDate(b.eventDate)}.
        </p>
      )}
      {b.flagged && role !== "customer" && (
        <p className="mt-4 rounded-[var(--radius-card)] bg-pomegranate/10 p-4 text-sm text-pomegranate">
          <strong>Flagged:</strong> {b.flagReason ?? "No reason given"}
        </p>
      )}

      {role === "customer" && ["Confirmed", "Preparation", "In Progress", "Completed"].includes(b.bookingStatus) && (
        <div className="mt-4">
          <QuotationButton booking={b} />
        </div>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <dl className="rounded-[var(--radius-card)] border border-parchment bg-white p-5">
          <h2 className="mb-2 text-lg font-semibold">Event</h2>
          <Row label="Type">{b.eventType}</Row>
          <Row label="Date">{formatDate(b.eventDate)}</Row>
          <Row label="Location">{b.location}</Row>
          <Row label="Guests">{b.guestCount}</Row>
          <Row label="Price per person">{formatBDT(b.packageSnapshot.pricePerPerson)}</Row>
          <Row label="Total amount"><span className="text-pomegranate">{formatBDT(b.totalAmount)}</span></Row>
          {b.specialInstructions && <Row label="Notes">{b.specialInstructions}</Row>}
        </dl>

        <dl className="rounded-[var(--radius-card)] border border-parchment bg-white p-5">
          <h2 className="mb-2 text-lg font-semibold">People</h2>
          {role !== "customer" && (
            <>
              <Row label="Customer">{b.customer?.name ?? "-"}</Row>
              <Row label="Email">{b.customer?.email ?? "-"}</Row>
              <Row label="Phone">{b.customer?.phone ?? "-"}</Row>
            </>
          )}
          {role !== "manager" && (
            <>
              <Row label="Caterer">{b.manager?.businessName ?? b.manager?.name ?? "-"}</Row>
              <Row label="Caterer phone">{b.manager?.phone ?? "-"}</Row>
            </>
          )}
        </dl>
      </div>

      <div className="mt-6">
        {role === "customer" && <CustomerActions id={b._id} status={b.bookingStatus} />}
        {role === "manager" && <ManagerActions id={b._id} status={b.bookingStatus} />}
        {role !== "admin" && !b.flagged && <div className="mt-3"><ReportIssue id={b._id} /></div>}
        {role === "admin" && (
          <AdminActions id={b._id} status={b.bookingStatus} paid={b.paymentStatus === "Paid"} flagged={!!b.flagged} />
        )}
      </div>

      {b.review ? (
        <div className="mt-6 rounded-[var(--radius-card)] border border-parchment bg-white p-5">
          <h2 className="text-lg font-semibold">Customer review</h2>
          <Stars value={b.review.rating} className="text-xl" />
          <p className="mt-1 text-sm text-ink/80">{b.review.comment}</p>
        </div>
      ) : (
        role === "customer" && b.bookingStatus === "Completed" && b.paymentStatus === "Paid" && (
          <div className="mt-6"><ReviewForm bookingId={b._id} /></div>
        )
      )}

      <details className="mt-8 rounded-[var(--radius-card)] border border-parchment bg-linen p-4">
        <summary className="cursor-pointer font-semibold">Menu agreed at booking time</summary>
        <div className="mt-4 space-y-4">
          {groups.map((g) => (
            <div key={g.cat}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cardamom">{g.cat}</h3>
              <ul className="mt-1 list-inside list-disc text-sm">
                {g.items.map((m) => <li key={m.name}>{m.name}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </details>

      <div className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">History</h2>
        <ol className="space-y-2 border-l-2 border-parchment pl-4">
          {[...b.statusHistory].reverse().map((h, i) => (
            <li key={i} className="text-sm">
              <span className="font-semibold">{h.status}</span>
              <span className="text-ink/60"> · {formatDateTime(h.at)}</span>
              {h.note && <div className="text-ink/70">{h.note}</div>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

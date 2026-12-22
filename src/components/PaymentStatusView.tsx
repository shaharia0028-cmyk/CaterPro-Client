"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clientApi } from "@/lib/api-client";
import { formatBDT, formatDateTime } from "@/lib/format";
import type { PaymentStatus } from "@/lib/types";

interface Result {
  transactionId: string;
  status: PaymentStatus;
  amount: number;
  bookingId: string;
  paidAt?: string;
  note?: string;
}

export default function PaymentStatusView({ tranId, hint }: { tranId: string; hint?: string }) {
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [checks, setChecks] = useState(0);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;

    async function check(n: number) {
      try {
        const res = await clientApi<{ data: Result }>("/payments/verify", {
          method: "POST",
          body: JSON.stringify({ transactionId: tranId }),
        });
        if (stop) return;
        setResult(res.data);
        setChecks(n);
        // The gateway can take a few seconds to confirm. Ask again a few times while pending.
        if (res.data.status === "Pending" && n < 8) timer = setTimeout(() => check(n + 1), 3000);
      } catch (e) {
        if (!stop) setError((e as Error).message);
      }
    }
    check(1);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [tranId]);

  const bookingHref = result ? `/dashboard/customer/bookings/${result.bookingId}` : "/dashboard/customer/bookings";

  if (error) {
    return (
      <Card tone="bad" title="We could not check your payment">
        <p>{error}</p>
        <Link href="/dashboard/customer/bookings" className="btn-primary mt-4">Go to my bookings</Link>
      </Card>
    );
  }
  if (!result) {
    return (
      <Card tone="wait" title="Checking your payment...">
        <p>Please wait while we confirm with the payment gateway.</p>
      </Card>
    );
  }
  if (result.status === "Paid") {
    return (
      <Card tone="good" title="Payment received. Thank you!">
        <p>{formatBDT(result.amount)} was paid successfully{result.paidAt ? ` on ${formatDateTime(result.paidAt)}` : ""}.</p>
        <p className="mt-1 text-xs text-ink/60">Transaction {result.transactionId}</p>
        <Link href={bookingHref} className="btn-primary mt-4">View booking and leave a review</Link>
      </Card>
    );
  }
  if (result.status === "Pending") {
    return (
      <Card tone="wait" title={checks >= 8 ? "Still waiting for confirmation" : "Confirming your payment..."}>
        <p>
          {checks >= 8
            ? "The gateway has not confirmed this payment yet. If money was deducted it will show here shortly. You can safely check again later."
            : "This usually takes a few seconds."}
        </p>
        <Link href={bookingHref} className="btn-outline mt-4">Back to booking</Link>
      </Card>
    );
  }
  return (
    <Card tone="bad" title={hint === "cancelled" ? "Payment cancelled" : "Payment was not completed"}>
      <p>No money was taken for this attempt. You can try again from your booking.</p>
      {result.note && <p className="mt-1 text-xs text-ink/60">{result.note}</p>}
      <Link href={bookingHref} className="btn-primary mt-4">Back to booking</Link>
    </Card>
  );
}

function Card({ tone, title, children }: { tone: "good" | "bad" | "wait"; title: string; children: React.ReactNode }) {
  const color = tone === "good" ? "border-cardamom bg-cardamom/10" : tone === "bad" ? "border-pomegranate bg-pomegranate/10" : "border-saffron bg-saffron/15";
  return (
    <div role="status" aria-live="polite" className={`mx-auto max-w-lg rounded-[var(--radius-card)] border-2 p-8 text-center ${color}`}>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <div className="mt-3 flex flex-col items-center text-sm">{children}</div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBDT } from "@/lib/format";

export interface BookCta {
  label: string;
  href?: string; // when missing, the button is disabled
  note?: string;
}

export default function GuestEstimator({
  price,
  minGuests,
  cta,
}: {
  price: number;
  minGuests: number;
  cta: BookCta;
}) {
  const [value, setValue] = useState(String(minGuests));
  const guests = Math.floor(Number(value));
  const valid = Number.isFinite(guests) && guests >= minGuests && guests <= 10000;
  const total = valid ? guests * price : 0;

  return (
    <div className="rounded-[var(--radius-card)] border border-parchment bg-white p-5 shadow-sm">
      <div className="leader text-sm">
        <span>Price per person</span>
        <span className="leader-dots" />
        <span className="text-xl font-semibold text-pomegranate">{formatBDT(price)}</span>
      </div>
      <p className="mt-1 text-xs text-ink/60">Minimum {minGuests} guests</p>

      <label htmlFor="guests" className="mb-1 mt-5 block text-sm font-medium">Number of guests</label>
      <input
        id="guests"
        type="number"
        inputMode="numeric"
        min={minGuests}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="field"
        aria-describedby="estimate-help"
      />
      {!valid && value !== "" && (
        <p role="alert" className="mt-1 text-xs text-pomegranate">Enter at least {minGuests} guests.</p>
      )}

      <div className="mt-4 rounded-[var(--radius-card)] bg-linen p-4">
        <p className="text-xs uppercase tracking-wide text-ink/60">Estimated total</p>
        <p className="font-serif text-3xl font-semibold text-pomegranate" aria-live="polite">
          {valid ? formatBDT(total) : "-"}
        </p>
        <p id="estimate-help" className="mt-1 text-xs text-ink/60">
          This is an estimate. The final amount is calculated by the server when you send your request.
        </p>
      </div>

      {cta.href ? (
        <Link
          href={valid ? `${cta.href}${cta.href.includes("?") ? "&" : "?"}guests=${guests}` : cta.href}
          className="btn-primary mt-4 w-full"
        >
          {cta.label}
        </Link>
      ) : (
        <button className="btn-primary mt-4 w-full" disabled>{cta.label}</button>
      )}
      {cta.note && <p className="mt-2 text-center text-xs text-ink/60">{cta.note}</p>}
      <p className="mt-4 border-t border-parchment pt-3 text-xs text-ink/70">
        <strong className="text-cardamom">Pay after service.</strong> No payment is taken when you request a booking.
      </p>
    </div>
  );
}

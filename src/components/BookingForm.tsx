"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ApiClientError, clientApi } from "@/lib/api-client";
import { formatBDT } from "@/lib/format";

const EVENT_TYPES = ["Wedding", "Engagement", "Birthday", "Corporate event", "Religious gathering", "Family gathering", "Other"];

function tomorrowInDhaka() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function BookingForm({
  packageId,
  price,
  minGuests,
  initialGuests,
}: {
  packageId: string;
  price: number;
  minGuests: number;
  initialGuests: number;
}) {
  const router = useRouter();
  const [guests, setGuests] = useState(String(Math.max(initialGuests, minGuests)));
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const minDate = useMemo(tomorrowInDhaka, []);

  const n = Math.floor(Number(guests));
  const validGuests = Number.isFinite(n) && n >= minGuests;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    if (!validGuests) return setErrors({ guestCount: `At least ${minGuests} guests are needed` });
    const f = new FormData(e.currentTarget);
    setLoading(true);
    try {
      const res = await clientApi<{ data: { _id: string } }>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId,
          eventType: f.get("eventType"),
          eventDate: f.get("eventDate"),
          location: f.get("location"),
          guestCount: n,
          specialInstructions: String(f.get("specialInstructions") ?? "").trim() || undefined,
        }),
      });
      toast.success("Request sent. The caterer will review it soon.");
      router.push(`/dashboard/customer/bookings/${res.data._id}`);
    } catch (err) {
      if (err instanceof ApiClientError) setErrors(err.fieldErrors);
      toast.error((err as Error).message);
      setLoading(false);
    }
  }

  const err = (k: string) => errors[k] && <p className="mt-1 text-xs text-pomegranate">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-6">
      <div>
        <label htmlFor="eventType" className="mb-1 block text-sm font-medium">Event type</label>
        <select id="eventType" name="eventType" required className="field" defaultValue="Wedding">
          {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        {err("eventType")}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="eventDate" className="mb-1 block text-sm font-medium">Event date</label>
          <input id="eventDate" name="eventDate" type="date" required min={minDate} className="field" />
          {err("eventDate")}
        </div>
        <div>
          <label htmlFor="guestCount" className="mb-1 block text-sm font-medium">Number of guests</label>
          <input
            id="guestCount"
            type="number"
            min={minGuests}
            required
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="field"
          />
          {err("guestCount")}
        </div>
      </div>
      <div>
        <label htmlFor="location" className="mb-1 block text-sm font-medium">Event location</label>
        <input id="location" name="location" required minLength={5} maxLength={200} placeholder="Venue name, road, area, city" className="field" />
        {err("location")}
      </div>
      <div>
        <label htmlFor="specialInstructions" className="mb-1 block text-sm font-medium">Special requirements (optional)</label>
        <textarea id="specialInstructions" name="specialInstructions" rows={3} maxLength={500} className="field" />
        {err("specialInstructions")}
      </div>

      <div className="rounded-[var(--radius-card)] bg-white p-4">
        <p className="text-xs uppercase tracking-wide text-ink/60">Estimated total</p>
        <p className="font-serif text-2xl font-semibold text-pomegranate">{validGuests ? formatBDT(n * price) : "-"}</p>
        <p className="text-xs text-ink/60">The final amount is calculated by the server. You pay only after the service is completed.</p>
      </div>

      <button className="btn-primary w-full" disabled={loading}>{loading ? "Sending..." : "Send booking request"}</button>
    </form>
  );
}

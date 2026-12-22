"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ApiClientError, clientApi } from "@/lib/api-client";

export default function ReviewForm({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (!rating) local.rating = "Choose a star rating";
    if (comment.trim().length < 5) local.comment = "Please write at least 5 characters";
    setErrors(local);
    if (Object.keys(local).length) return;
    setLoading(true);
    try {
      await clientApi("/reviews", { method: "POST", body: JSON.stringify({ bookingId, rating, comment: comment.trim() }) });
      toast.success("Thank you for your review!");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) setErrors(err.fieldErrors);
      toast.error((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-[var(--radius-card)] border border-parchment bg-linen p-5" noValidate>
      <h2 className="text-lg font-semibold">How was your event?</h2>
      <div>
        <div role="radiogroup" aria-label="Rating" className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              className={`text-3xl leading-none transition-colors ${n <= (hover || rating) ? "text-saffron" : "text-parchment"}`}
            >
              ★
            </button>
          ))}
        </div>
        {errors.rating && <p className="mt-1 text-xs text-pomegranate">{errors.rating}</p>}
      </div>
      <div>
        <label htmlFor="comment" className="mb-1 block text-sm font-medium">Your review</label>
        <textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} maxLength={500} className="field" placeholder="Food, service, timing..." />
        {errors.comment && <p className="mt-1 text-xs text-pomegranate">{errors.comment}</p>}
      </div>
      <button className="btn-primary" disabled={loading}>{loading ? "Sending..." : "Submit review"}</button>
    </form>
  );
}

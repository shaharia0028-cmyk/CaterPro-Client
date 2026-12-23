"use client";

import { toast } from "sonner";

export default function Newsletter() {
  return (
    <form
      className="mt-3 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        toast.info("Newsletter sign-up is coming soon");
      }}
    >
      <input type="email" required placeholder="Your email" aria-label="Email for newsletter" className="field min-w-0 text-ink" />
      <button className="btn-primary shrink-0">Subscribe</button>
    </form>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { clientApi } from "@/lib/api-client";

export default function WishlistButton({ packageId, initialSaved }: { packageId: string; initialSaved: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      await clientApi(`/wishlist/${packageId}`, { method: saved ? "DELETE" : "PUT" });
      setSaved(!saved);
      toast.success(saved ? "Removed from wishlist" : "Saved to wishlist");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update wishlist");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={toggle} disabled={busy} aria-pressed={saved} className="btn-outline w-full">
      {saved ? "♥ Saved to wishlist" : "♡ Save to wishlist"}
    </button>
  );
}

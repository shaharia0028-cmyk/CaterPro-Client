"use client";

import { confirmDialog } from "@/components/ui/confirm";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { clientApi } from "@/lib/api-client";

export default function ActiveToggle({ userId, isActive, name }: { userId: string; isActive: boolean; name: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    const next = !isActive;
    // Built-in confirmation (browser dialogs are fine in the app itself).
    if (!(await confirmDialog(`${next ? "Activate" : "Deactivate"} ${name}?`))) return;
    setLoading(true);
    try {
      await clientApi(`/admin/users/${userId}/active`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: next }),
      });
      toast.success(`${name} ${next ? "activated" : "deactivated"}`);
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={toggle} disabled={loading} className="btn-outline px-3 py-1 text-xs">
      {loading ? "..." : isActive ? "Deactivate" : "Activate"}
    </button>
  );
}

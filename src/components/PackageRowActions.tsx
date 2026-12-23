"use client";

import { confirmDialog } from "@/components/ui/confirm";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { clientApi } from "@/lib/api-client";

export default function PackageRowActions({
  id,
  name,
  isPublished,
  role,
}: {
  id: string;
  name: string;
  isPublished: boolean;
  role: "manager" | "admin";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function run(fn: () => Promise<{ message?: string } | void>, ok: string) {
    setLoading(true);
    try {
      const res = await fn();
      toast.success((res && res.message) || ok);
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const togglePublish = () =>
    run(
      () =>
        role === "manager"
          ? clientApi(`/manager/packages/${id}`, { method: "PATCH", body: JSON.stringify({ isPublished: !isPublished }) })
          : clientApi(`/admin/packages/${id}/visibility`, { method: "PATCH", body: JSON.stringify({ isPublished: !isPublished }) }),
      isPublished ? "Package hidden" : "Package published",
    );

  const remove = async () => {
    if (!(await confirmDialog(`Delete "${name}"? Packages that already have bookings are archived instead.`))) return;
    run(() => clientApi<{ message?: string }>(role === "manager" ? `/manager/packages/${id}` : `/admin/packages/${id}`, { method: "DELETE" }), "Package deleted");
  };

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Link href={`/dashboard/${role}/packages/${id}/edit`} className="btn-outline px-3 py-1 text-xs">Edit</Link>
      <button className="btn-outline px-3 py-1 text-xs" onClick={togglePublish} disabled={loading}>
        {isPublished ? "Unpublish" : "Publish"}
      </button>
      <button className="btn-outline px-3 py-1 text-xs text-pomegranate" onClick={remove} disabled={loading}>Delete</button>
    </div>
  );
}

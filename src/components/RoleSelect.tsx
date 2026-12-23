"use client";

import { confirmDialog } from "@/components/ui/confirm";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { clientApi } from "@/lib/api-client";

export default function RoleSelect({ userId, name }: { userId: string; name: string }) {
  const router = useRouter();

  async function change(role: string) {
    if (!role || !(await confirmDialog(`Make ${name} ${role === "admin" ? "an Admin" : "a Catering Manager"}?`))) return;
    try {
      await clientApi(`/admin/users/${userId}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
      toast.success("Role updated");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not change the role");
    }
  }

  return (
    <select value="" onChange={(e) => change(e.target.value)} aria-label={`Change role of ${name}`} className="field w-auto text-xs">
      <option value="">Change role</option>
      <option value="manager">Catering Manager</option>
      <option value="admin">Admin</option>
    </select>
  );
}

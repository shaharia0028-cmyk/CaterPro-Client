import { redirect } from "next/navigation";
import { dashboardPath, requireRole } from "@/lib/session";

export default async function DashboardIndex() {
  const { role } = await requireRole();
  redirect(dashboardPath(role));
}

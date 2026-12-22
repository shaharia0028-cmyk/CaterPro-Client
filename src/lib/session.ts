import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export type Role = "admin" | "manager" | "customer";

export const dashboardPath = (role: string) =>
  role === "admin" ? "/dashboard/admin" : role === "manager" ? "/dashboard/manager" : "/dashboard/customer";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Always reads role and isActive from the database (skips the 5 minute cookie cache). */
export async function getFreshSession() {
  return auth.api.getSession({ headers: await headers(), query: { disableCookieCache: true } });
}

/** Use in server layouts and pages. Redirects if not logged in, deactivated, or wrong role. */
export async function requireRole(...allowed: Role[]) {
  const session = await getFreshSession();
  if (!session) redirect("/login");
  const user = session.user as typeof session.user & { role?: string; isActive?: boolean };
  if (user.isActive === false) redirect("/unauthorized");
  const role = (user.role ?? "customer") as Role;
  if (allowed.length && !allowed.includes(role)) redirect("/unauthorized");
  return { session, user, role };
}

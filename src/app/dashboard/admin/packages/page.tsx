import type { Metadata } from "next";
import PackagesTable from "@/components/PackagesTable";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "All packages" };

export default async function Page({ searchParams }: PageProps<"/dashboard/admin/packages">) {
  await requireRole("admin");
  return <PackagesTable role="admin" basePath="/dashboard/admin/packages" searchParams={await searchParams} />;
}

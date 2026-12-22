import type { Metadata } from "next";
import PackagesTable from "@/components/PackagesTable";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "My packages" };

export default async function Page({ searchParams }: PageProps<"/dashboard/manager/packages">) {
  await requireRole("manager");
  return <PackagesTable role="manager" basePath="/dashboard/manager/packages" searchParams={await searchParams} />;
}

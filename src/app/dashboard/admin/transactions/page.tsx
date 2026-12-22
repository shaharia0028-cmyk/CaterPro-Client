import type { Metadata } from "next";
import PaymentsList from "@/components/PaymentsList";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Transactions" };

export default async function Page({ searchParams }: PageProps<"/dashboard/admin/transactions">) {
  await requireRole("admin");
  return <PaymentsList role="admin" basePath="/dashboard/admin/transactions" searchParams={await searchParams} />;
}

import type { Metadata } from "next";
import PaymentsList from "@/components/PaymentsList";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Payments" };

export default async function Page({ searchParams }: PageProps<"/dashboard/customer/payments">) {
  await requireRole("customer");
  return <PaymentsList role="customer" basePath="/dashboard/customer/payments" searchParams={await searchParams} />;
}

import type { Metadata } from "next";
import PaymentsList from "@/components/PaymentsList";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Payments" };

export default async function Page({ searchParams }: PageProps<"/dashboard/manager/payments">) {
  await requireRole("manager");
  return <PaymentsList role="manager" basePath="/dashboard/manager/payments" searchParams={await searchParams} />;
}

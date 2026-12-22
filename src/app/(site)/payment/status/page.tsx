import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PaymentStatusView from "@/components/PaymentStatusView";
import { getFreshSession, requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Payment status" };

export default async function PaymentStatusPage({ searchParams }: PageProps<"/payment/status">) {
  const sp = await searchParams;
  const tran = Array.isArray(sp.tran_id) ? sp.tran_id[0] : sp.tran_id;
  const result = Array.isArray(sp.result) ? sp.result[0] : sp.result;
  if (!tran || !/^[A-Za-z0-9_-]{8,60}$/.test(tran)) redirect("/dashboard/customer/bookings");
  if (!(await getFreshSession())) redirect(`/login?next=${encodeURIComponent(`/payment/status?tran_id=${tran}`)}`);
  await requireRole("customer");
  return (
    <div className="px-4 py-16">
      <PaymentStatusView tranId={tran} hint={result} />
    </div>
  );
}

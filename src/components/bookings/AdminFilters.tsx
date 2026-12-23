import { serverApi } from "@/lib/api";

export default async function AdminFilters({ values }: { values: Record<string, string | undefined> }) {
  const managers = await serverApi<{ data: { _id: string; name: string; businessName?: string }[] }>("/admin/managers?limit=50")
    .then((r) => r.data)
    .catch(() => []);

  return (
    <>
      <input name="customer" defaultValue={values.customer} placeholder="Customer name" aria-label="Customer name" className="field w-auto" />
      <select name="managerId" defaultValue={values.managerId ?? ""} aria-label="Filter by manager" className="field w-auto">
        <option value="">All managers</option>
        {managers.map((m) => <option key={m._id} value={m._id}>{m.businessName ?? m.name}</option>)}
      </select>
      <input type="date" name="date" defaultValue={values.date} aria-label="Event date" className="field w-auto" />
      <select name="paymentStatus" defaultValue={values.paymentStatus ?? ""} aria-label="Filter by payment" className="field w-auto">
        <option value="">All payments</option>
        {["Unpaid", "Pending", "Paid", "Failed", "Refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </>
  );
}

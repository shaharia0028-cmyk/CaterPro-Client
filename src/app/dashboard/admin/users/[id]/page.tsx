import Link from "next/link";
import { serverApi } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { requireRole } from "@/lib/session";

interface Detail {
  user: { name: string; email: string; role?: string; phone?: string; businessName?: string; address?: string; isActive?: boolean };
  packages: { _id: string; name: string; pricePerPerson: number }[];
  bookings: { _id: string; packageSnapshot: { name: string }; eventDate: string; bookingStatus: string; paymentStatus: string; totalAmount: number }[];
}

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin");
  const { id } = await params;
  const { data } = await serverApi<{ data: Detail }>(`/admin/users/${id}`);
  const u = data.user;

  return (
    <section className="mx-auto max-w-4xl">
      <h1 className="text-3xl font-semibold">{u.name}</h1>
      <p className="mt-1 text-sm text-ink/70">
        {[u.role ?? "customer", u.isActive === false ? "Inactive" : "Active", u.email, u.phone, u.businessName, u.address].filter(Boolean).join(" · ")}
      </p>

      {u.role === "manager" && (
        <>
          <h2 className="mt-6 text-xl font-semibold">Packages ({data.packages.length})</h2>
          <ul className="mt-2 space-y-2">
            {data.packages.map((p) => (
              <li key={p._id} className="rounded border border-parchment bg-white p-3 text-sm">
                <Link href={`/dashboard/admin/packages/${p._id}/edit`} className="underline">{p.name}</Link> · {formatBDT(p.pricePerPerson)}
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mt-6 text-xl font-semibold">Recent bookings</h2>
      {data.bookings.length === 0 && <p className="mt-2 text-sm text-ink/60">No bookings yet.</p>}
      <ul className="mt-2 space-y-2">
        {data.bookings.map((b) => (
          <li key={b._id} className="rounded border border-parchment bg-white p-3 text-sm">
            <Link href={`/dashboard/admin/bookings/${b._id}`} className="underline">{b.packageSnapshot.name}</Link>
            {" · "}{formatDate(b.eventDate)} · {formatBDT(b.totalAmount)} · {b.bookingStatus} · {b.paymentStatus}
          </li>
        ))}
      </ul>
    </section>
  );
}

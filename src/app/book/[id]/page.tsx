import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BookingForm from "@/components/BookingForm";
import Img from "@/components/site/Img";
import { formatBDT } from "@/lib/format";
import { ApiError, publicGet } from "@/lib/public-api";
import { getFreshSession, requireRole } from "@/lib/session";
import type { PackageDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Request a booking" };

export default async function BookPage({ params, searchParams }: PageProps<"/book/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  if (!(await getFreshSession())) redirect(`/login?next=${encodeURIComponent(`/book/${id}`)}`);
  await requireRole("customer");

  let pkg: PackageDetail;
  try {
    pkg = (await publicGet<{ data: PackageDetail }>(`/packages/${id}`)).data;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) notFound();
    throw e;
  }
  const g = Number(Array.isArray(sp.guests) ? sp.guests[0] : sp.guests) || pkg.minGuests;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href={`/packages/${pkg._id}`} className="text-sm text-pomegranate underline">Back to package</Link>
      <h1 className="mb-6 mt-2 text-4xl font-semibold">Request a booking</h1>
      <div className="grid gap-8 md:grid-cols-[1fr_20rem]">
        <BookingForm packageId={pkg._id} price={pkg.pricePerPerson} minGuests={pkg.minGuests} initialGuests={g} />
        <aside className="h-fit rounded-[var(--radius-card)] border border-parchment bg-white p-4">
          {pkg.images[0] && <Img src={pkg.images[0]} alt="" className="mb-3 aspect-[4/3] w-full rounded object-cover" />}
          <h2 className="text-xl font-semibold">{pkg.name}</h2>
          <p className="text-sm text-ink/60">{pkg.manager?.businessName ?? pkg.manager?.name}</p>
          <div className="leader mt-3 text-sm">
            <span>Per person</span><span className="leader-dots" />
            <span className="font-semibold text-pomegranate">{formatBDT(pkg.pricePerPerson)}</span>
          </div>
          <p className="mt-1 text-xs text-ink/60">Minimum {pkg.minGuests} guests</p>
        </aside>
      </div>
    </div>
  );
}

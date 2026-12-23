import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import GuestEstimator, { type BookCta } from "@/components/site/GuestEstimator";
import ImageGallery from "@/components/site/ImageGallery";
import Img from "@/components/site/Img";
import Ornament from "@/components/site/Ornament";
import { ApiError, publicGet } from "@/lib/public-api";
import { getSession } from "@/lib/session";
import WishlistButton from "@/components/WishlistButton";
import { serverApi } from "@/lib/api";
import Stars from "@/components/Stars";
import { formatDate } from "@/lib/format";
import { FOOD_CATEGORIES, type PackageDetail, type ReviewItem } from "@/lib/types";

const getPackage = cache(async (id: string) => {
  try {
    return (await publicGet<{ data: PackageDetail }>(`/packages/${id}`)).data;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  }
});

export async function generateMetadata({ params }: PageProps<"/packages/[id]">): Promise<Metadata> {
  const { id } = await params;
  const pkg = await getPackage(id).catch(() => null);
  if (!pkg) return { title: "Package not found" };
  return { title: pkg.name, description: pkg.description.slice(0, 150) };
}

export default async function PackageDetailsPage({ params }: PageProps<"/packages/[id]">) {
  const { id } = await params;
  const pkg = await getPackage(id);
  if (!pkg) notFound();

  const reviewData = await publicGet<{ data: ReviewItem[]; summary: { average: number; count: number } }>(`/reviews/package/${id}`).catch(() => null);
  const session = await getSession();
  const role = (session?.user as { role?: string } | undefined)?.role ?? "customer";
  const bookPath = `/book/${pkg._id}`;

  const cta: BookCta = !session
    ? { label: "Sign in to book", href: `/login?next=${encodeURIComponent(bookPath)}` }
    : role === "customer"
      ? { label: "Request this package", href: bookPath }
      : { label: "Request this package", note: "Only customer accounts can send booking requests." };

  const wishlist =
    session && role === "customer"
      ? await serverApi<{ data: { saved: boolean } }>(`/wishlist/${pkg._id}`).catch(() => null)
      : null;

  const caterer = pkg.manager?.businessName ?? pkg.manager?.name;
  const groups = FOOD_CATEGORIES.map((cat) => ({
    cat,
    items: pkg.menuItems.filter((m) => m.foodCategory === cat),
  })).filter((g) => g.items.length);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav className="mb-4 text-sm text-ink/60" aria-label="Breadcrumb">
        <Link href="/packages" className="hover:underline">Packages</Link>
        {pkg.category && <> / <Link href={`/packages?category=${pkg.category._id}`} className="hover:underline">{pkg.category.name}</Link></>}
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <ImageGallery images={pkg.images} alt={pkg.name} />

          <div className="mt-8">
            {pkg.category && (
              <span className="rounded bg-pomegranate/10 px-2 py-1 text-xs font-semibold text-pomegranate">{pkg.category.name}</span>
            )}
            <h1 className="mt-2 text-4xl font-semibold">{pkg.name}</h1>
            {caterer && (
              <p className="mt-1 flex items-center gap-2 text-sm text-ink/70">
                {pkg.manager?.image && <Img src={pkg.manager.image} alt="" className="h-6 w-6 rounded-full object-cover" />}
                Catered by <strong>{caterer}</strong>
              </p>
            )}
            {reviewData && reviewData.summary.count > 0 && (
              <p className="mt-2 flex items-center gap-2 text-sm">
                <Stars value={reviewData.summary.average} /> <strong>{reviewData.summary.average}</strong>
                <span className="text-ink/60">({reviewData.summary.count} {reviewData.summary.count === 1 ? "review" : "reviews"})</span>
              </p>
            )}
            <p className="mt-4 whitespace-pre-line text-ink/80">{pkg.description}</p>
          </div>

          {/* Printed menu */}
          <section className="mt-10 rounded-[var(--radius-card)] border border-parchment bg-linen p-6 md:p-8" aria-labelledby="menu-heading">
            <h2 id="menu-heading" className="text-center text-3xl font-semibold text-pomegranate">The Menu</h2>
            <div className="my-4"><Ornament /></div>
            <div className="space-y-8">
              {groups.map((g) => (
                <div key={g.cat}>
                  <h3 className="mb-3 text-center text-sm font-semibold uppercase tracking-[0.2em] text-cardamom">{g.cat}</h3>
                  <ul className="space-y-4">
                    {g.items.map((m) => (
                      <li key={m.name} className="flex items-start gap-3">
                        {m.image && <Img src={m.image} alt="" className="h-14 w-14 shrink-0 rounded object-cover" />}
                        <div>
                          <p className="font-semibold">{m.name}</p>
                          {m.description && <p className="text-sm text-ink/65">{m.description}</p>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {pkg.additionalInfo && (
            <section className="mt-6">
              <h2 className="text-xl font-semibold">Good to know</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-ink/75">{pkg.additionalInfo}</p>
            </section>
          )}

          {reviewData && reviewData.data.length > 0 && (
            <section className="mt-10" aria-labelledby="reviews-heading">
              <h2 id="reviews-heading" className="text-2xl font-semibold">Customer reviews</h2>
              <ul className="mt-4 space-y-4">
                {reviewData.data.map((r) => (
                  <li key={r._id} className="rounded-[var(--radius-card)] border border-parchment bg-white p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Stars value={r.rating} />
                      <span className="text-xs text-ink/55">{formatDate(r.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-sm text-ink/80">{r.comment}</p>
                    <p className="mt-1 text-xs font-semibold">{r.name}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside>
          <div className="lg:sticky lg:top-24">
            <GuestEstimator price={pkg.pricePerPerson} minGuests={pkg.minGuests} cta={cta} />
            {wishlist && (
              <div className="mt-3">
                <WishlistButton key={pkg._id} packageId={pkg._id} initialSaved={wishlist.data.saved} />
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Pagination from "@/components/Pagination";
import PackageCard from "@/components/site/PackageCard";
import PackageFilters, { type Filters } from "@/components/site/PackageFilters";
import { publicGet } from "@/lib/public-api";
import type { Category, PackageListItem, Pagination as PageInfo } from "@/lib/types";

export const metadata: Metadata = {
  title: "Catering packages",
  description: "Browse catering packages by occasion, price and guest count.",
};

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function PackagesPage({ searchParams }: PageProps<"/packages">) {
  const sp = await searchParams;
  const filters: Filters = {
    search: first(sp.search),
    category: first(sp.category),
    minPrice: first(sp.minPrice),
    maxPrice: first(sp.maxPrice),
    guests: first(sp.guests),
    sort: first(sp.sort),
  };
  const page = Number(first(sp.page)) || 1;

  const qs = new URLSearchParams({ page: String(page) });
  for (const [k, v] of Object.entries(filters)) if (v) qs.set(k, v);

  let list: { data: PackageListItem[]; pagination: PageInfo } | null = null;
  let categories: Category[] = [];
  let error = "";
  try {
    const [l, c] = await Promise.all([
      publicGet<{ data: PackageListItem[]; pagination: PageInfo }>(`/packages?${qs}`),
      publicGet<{ data: Category[] }>("/categories", 60),
    ]);
    list = l;
    categories = c.data;
  } catch (e) {
    error = (e as Error).message;
  }

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-semibold">Catering packages</h1>
      <p className="mt-1 text-ink/70">Every price is per person. Payment happens only after your event is served.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside><PackageFilters categories={categories} values={filters} /></aside>

        <section aria-live="polite">
          {error ? (
            <div role="alert" className="rounded-[var(--radius-card)] bg-pomegranate/10 p-6 text-pomegranate">
              We could not load packages right now. Please try again in a moment.
            </div>
          ) : list && list.data.length ? (
            <>
              <p className="mb-4 text-sm text-ink/60">
                {list.pagination.total} {list.pagination.total === 1 ? "package" : "packages"} found
              </p>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {list.data.map((p) => <PackageCard key={p._id} p={p} />)}
              </div>
              <Pagination
                basePath="/packages"
                params={{ ...filters }}
                page={list.pagination.page}
                totalPages={list.pagination.totalPages}
              />
            </>
          ) : (
            <div className="rounded-[var(--radius-card)] border border-dashed border-parchment p-12 text-center">
              <h2 className="text-2xl font-semibold">No packages match</h2>
              <p className="mt-1 text-ink/60">Try a wider price range or fewer filters.</p>
              {hasFilters && <Link href="/packages" className="btn-primary mt-5">Clear filters</Link>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

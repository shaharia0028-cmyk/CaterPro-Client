import PackageCard from "@/components/site/PackageCard";
import { publicGet } from "@/lib/public-api";
import { requireRole } from "@/lib/session";
import type { PackageListItem } from "@/lib/types";

export default async function CustomerPackagesPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  await requireRole("customer");
  const { search } = await searchParams;
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  const { data } = await publicGet<{ data: PackageListItem[] }>(`/packages${qs}`, 60);

  return (
    <section className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-semibold">Explore packages</h1>
      <form className="mt-4 flex max-w-md gap-2">
        <input name="search" defaultValue={search} placeholder="Search packages" aria-label="Search packages" className="field" />
        <button className="btn-primary">Search</button>
      </form>
      {data.length === 0 ? (
        <p className="mt-6 text-ink/60">No packages found.</p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((p) => <PackageCard key={p._id} p={p} />)}
        </div>
      )}
      <a href="/packages" className="mt-6 inline-block text-sm font-semibold text-pomegranate underline">All packages with filters and sorting</a>
    </section>
  );
}

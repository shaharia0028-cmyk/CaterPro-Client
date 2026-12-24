import Link from "next/link";
import Pagination from "@/components/Pagination";
import PackageRowActions from "@/components/PackageRowActions";
import Img from "@/components/site/Img";
import { serverApi } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Pagination as PageInfo } from "@/lib/types";

interface Row {
  _id: string;
  name: string;
  image?: string;
  pricePerPerson: number;
  minGuests: number;
  isPublished: boolean;
  menuItemsCount: number;
  category?: { name: string };
  manager?: { name?: string; businessName?: string };
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function PackagesTable({
  role,
  basePath,
  searchParams,
}: {
  role: "manager" | "admin";
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const search = first(searchParams.search);
  const status = first(searchParams.status);
  const category = role === "admin" ? first(searchParams.category) : undefined;
  const manager = role === "admin" ? first(searchParams.manager) : undefined;
  const page = Number(first(searchParams.page)) || 1;
  const qs = new URLSearchParams({ page: String(page) });
  if (search) qs.set("search", search);
  if (status) qs.set("status", status);
  if (category) qs.set("category", category);
  if (manager) qs.set("manager", manager);

  type Option = { _id: string; name: string; businessName?: string };
  const options = async (path: string) => (await serverApi<{ data: Option[] }>(path).catch(() => ({ data: [] as Option[] }))).data;
  const [categories, managers] =
    role === "admin" ? await Promise.all([options("/admin/categories"), options("/admin/managers?limit=50")]) : [[], []];

  let result: { data: Row[]; pagination: PageInfo } | null = null;
  let error = "";
  try {
    result = await serverApi(`${role === "manager" ? "/manager/packages" : "/admin/packages"}?${qs}`);
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">{role === "manager" ? "My packages" : "All packages"}</h1>
          {result && <p className="text-sm text-ink/60">{result.pagination.total} total</p>}
        </div>
        {role === "manager" && <Link href="/dashboard/manager/packages/new" className="btn-primary">Add package</Link>}
      </div>

      <form action={basePath} className="mb-4 flex flex-wrap gap-2">
        <input name="search" defaultValue={search} placeholder="Search packages" className="field max-w-xs" />
        <select name="status" defaultValue={status ?? ""} className="field w-auto" aria-label="Filter by visibility">
          <option value="">All</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        {role === "admin" && (
          <>
            <select name="category" defaultValue={category ?? ""} className="field w-auto" aria-label="Filter by category">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <select name="manager" defaultValue={manager ?? ""} className="field w-auto" aria-label="Filter by caterer">
              <option value="">All caterers</option>
              {managers.map((m) => <option key={m._id} value={m._id}>{m.businessName ?? m.name}</option>)}
            </select>
          </>
        )}
        <button className="btn-primary">Filter</button>
        <Link href={basePath} className="btn-outline">Clear</Link>
      </form>

      {error ? (
        <p role="alert" className="rounded-[var(--radius-card)] bg-pomegranate/10 p-4 text-sm text-pomegranate">{error}</p>
      ) : result && result.data.length ? (
        <>
          <div className="rounded-[var(--radius-card)] md:overflow-x-auto md:border md:border-parchment md:bg-white">
            <table className="block w-full text-left text-sm md:table">
              <thead className="hidden md:table-header-group bg-linen text-xs uppercase tracking-wide text-ink/70">
                <tr>
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Category</th>
                  {role === "admin" && <th className="px-4 py-3">Caterer</th>}
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Min guests</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="block space-y-3 md:table-row-group md:space-y-0">
                {result.data.map((p) => (
                  <tr key={p._id} className="grid grid-cols-2 rounded-[var(--radius-card)] border border-parchment bg-white align-middle md:table-row md:rounded-none md:border-x-0 md:border-b-0">
                    <td className="col-span-2 px-4 py-3 md:min-w-64">
                      <div className="flex items-center gap-3">
                        {p.image && <Img src={p.image} alt="" className="h-12 w-16 rounded object-cover" />}
                        <Link href={`/dashboard/${role}/packages/${p._id}/edit`} className="font-medium hover:text-pomegranate">{p.name}</Link>
                      </div>
                    </td>
                    <td className="px-4 py-2 max-md:before:block max-md:before:text-xs max-md:before:text-ink/60 max-md:before:content-['Category']">{p.category?.name ?? "-"}</td>
                    {role === "admin" && <td className="px-4 py-2 max-md:before:block max-md:before:text-xs max-md:before:text-ink/60 max-md:before:content-['Caterer']">{p.manager?.businessName ?? p.manager?.name ?? "-"}</td>}
                    <td className="px-4 py-2 whitespace-nowrap max-md:before:block max-md:before:text-xs max-md:before:text-ink/60 max-md:before:content-['Price']">{formatBDT(p.pricePerPerson)}</td>
                    <td className="px-4 py-2 max-md:before:block max-md:before:text-xs max-md:before:text-ink/60 max-md:before:content-['Min_guests']">{p.minGuests}</td>
                    <td className="px-4 py-2 max-md:before:block max-md:before:text-xs max-md:before:text-ink/60 max-md:before:content-['Items']">{p.menuItemsCount}</td>
                    <td className="px-4 py-2 max-md:before:block max-md:before:text-xs max-md:before:text-ink/60 max-md:before:content-['Visibility']">
                      <span className={`rounded px-2 py-0.5 text-xs font-semibold ${p.isPublished ? "bg-cardamom/15 text-cardamom" : "bg-ink/10 text-ink/70"}`}>
                        {p.isPublished ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="col-span-2 px-4 py-3"><PackageRowActions id={p._id} name={p.name} isPublished={p.isPublished} role={role} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination basePath={basePath} params={{ search, status, category, manager }} page={result.pagination.page} totalPages={result.pagination.totalPages} />
        </>
      ) : (
        <div className="rounded-[var(--radius-card)] border border-dashed border-parchment p-12 text-center">
          <h2 className="text-2xl font-semibold">No packages yet</h2>
          {role === "manager" && (
            <>
              <p className="mt-1 text-ink/60">Create your first package so customers can book it.</p>
              <Link href="/dashboard/manager/packages/new" className="btn-primary mt-5">Add package</Link>
            </>
          )}
        </div>
      )}
    </section>
  );
}

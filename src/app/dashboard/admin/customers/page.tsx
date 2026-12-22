import type { Metadata } from "next";
import Link from "next/link";
import ListFilters from "@/components/ListFilters";
import Pagination from "@/components/Pagination";
import UserTable, { type UserRow } from "@/components/UserTable";
import { serverApi } from "@/lib/api";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Customers" };

interface ListResponse {
  data: UserRow[];
  pagination: { page: number; totalPages: number; total: number };
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function CustomersPage({ searchParams }: PageProps<"/dashboard/admin/customers">) {
  await requireRole("admin");
  const sp = await searchParams;
  const search = first(sp.search);
  const status = first(sp.status);
  const page = Number(first(sp.page)) || 1;

  const qs = new URLSearchParams({ page: String(page) });
  if (search) qs.set("search", search);
  if (status) qs.set("status", status);

  let result: ListResponse | null = null;
  let error = "";
  try {
    result = await serverApi<ListResponse>(`/admin/customers?${qs}`);
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Customers</h1>
          {result && <p className="text-sm text-ink/60">{result.pagination.total} total</p>}
        </div>
        
      </div>
      <ListFilters action="/dashboard/admin/customers" search={search} status={status} placeholder="Search by name or email" />
      {error ? (
        <p role="alert" className="rounded-[var(--radius-card)] bg-pomegranate/10 p-4 text-sm text-pomegranate">{error}</p>
      ) : (
        result && (
          <>
            <UserTable rows={result.data} showBusiness={false} />
            <Pagination
              basePath="/dashboard/admin/customers"
              params={{ search, status }}
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
            />
          </>
        )
      )}
    </section>
  );
}

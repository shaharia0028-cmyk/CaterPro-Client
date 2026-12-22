import type { Metadata } from "next";
import CategoryManager, { type CategoryRow } from "@/components/CategoryManager";
import { serverApi } from "@/lib/api";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireRole("admin");
  let categories: CategoryRow[] = [];
  let error = "";
  try {
    categories = (await serverApi<{ data: CategoryRow[] }>("/admin/categories")).data;
  } catch (e) {
    error = (e as Error).message;
  }
  return (
    <section className="mx-auto max-w-3xl">
      <h1 className="mb-1 text-3xl font-semibold">Categories</h1>
      <p className="mb-6 text-sm text-ink/70">Categories group packages by occasion. A category with packages can be deactivated but not deleted.</p>
      {error ? (
        <p role="alert" className="rounded-[var(--radius-card)] bg-pomegranate/10 p-4 text-sm text-pomegranate">{error}</p>
      ) : (
        <CategoryManager categories={categories} />
      )}
    </section>
  );
}

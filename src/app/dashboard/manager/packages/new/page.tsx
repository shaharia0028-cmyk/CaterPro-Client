import type { Metadata } from "next";
import Link from "next/link";
import PackageForm from "@/components/PackageForm";
import { publicGet } from "@/lib/public-api";
import { requireRole } from "@/lib/session";
import type { Category } from "@/lib/types";

export const metadata: Metadata = { title: "Add package" };

export default async function NewPackagePage() {
  await requireRole("manager");
  const { data: categories } = await publicGet<{ data: Category[] }>("/categories");
  return (
    <section className="mx-auto max-w-3xl">
      <Link href="/dashboard/manager/packages" className="text-sm text-pomegranate underline">Back to packages</Link>
      <h1 className="mb-6 mt-2 text-3xl font-semibold">Add package</h1>
      {categories.length ? (
        <PackageForm categories={categories} />
      ) : (
        <p className="rounded-[var(--radius-card)] bg-saffron/15 p-4 text-sm">No categories exist yet. Ask the admin to add one first.</p>
      )}
    </section>
  );
}

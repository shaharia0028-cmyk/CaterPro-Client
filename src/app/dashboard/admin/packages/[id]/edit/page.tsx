import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PackageForm, { type PackageFormValues } from "@/components/PackageForm";
import { serverApi } from "@/lib/api";
import { ApiError, publicGet } from "@/lib/public-api";
import { requireRole } from "@/lib/session";
import type { Category, MenuItem } from "@/lib/types";

export const metadata: Metadata = { title: "Edit package" };

interface Doc {
  name: string;
  description: string;
  categoryId: string;
  pricePerPerson: number;
  minGuests: number;
  images: string[];
  menuItems: MenuItem[];
  additionalInfo?: string;
  isPublished: boolean;
}

export default async function EditPackagePage({ params }: PageProps<"/dashboard/admin/packages/[id]/edit">) {
  await requireRole("admin");
  const { id } = await params;

  let doc: Doc;
  try {
    doc = (await serverApi<{ data: Doc }>(`/admin/packages/${id}`)).data;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) notFound();
    throw e;
  }
  const { data: categories } = await publicGet<{ data: Category[] }>("/categories");

  const initial: PackageFormValues = {
    name: doc.name,
    description: doc.description,
    categoryId: doc.categoryId,
    pricePerPerson: String(doc.pricePerPerson),
    minGuests: String(doc.minGuests),
    images: doc.images,
    menuItems: doc.menuItems.map((m) => ({
      name: m.name,
      description: m.description ?? "",
      foodCategory: m.foodCategory,
      image: m.image ?? "",
    })),
    additionalInfo: doc.additionalInfo ?? "",
    isPublished: doc.isPublished,
  };

  return (
    <section className="mx-auto max-w-3xl">
      <Link href="/dashboard/admin/packages" className="text-sm text-pomegranate underline">Back to packages</Link>
      <h1 className="mb-1 mt-2 text-3xl font-semibold">Edit package</h1>
      <p className="mb-6 text-sm text-ink/60">Changes apply to new bookings. Existing bookings keep the price and menu they were made with.</p>
      <PackageForm categories={categories} initial={initial} packageId={id} base="/admin" />
    </section>
  );
}

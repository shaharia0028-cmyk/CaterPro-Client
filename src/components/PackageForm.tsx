"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ApiClientError, clientApi } from "@/lib/api-client";
import { FOOD_CATEGORIES, type Category } from "@/lib/types";
import ImageUploader from "./ImageUploader";

type FoodCategory = (typeof FOOD_CATEGORIES)[number];
interface ItemState {
  key: string;
  name: string;
  description: string;
  foodCategory: FoodCategory;
  image: string;
}

export interface PackageFormValues {
  name: string;
  description: string;
  categoryId: string;
  pricePerPerson: string;
  minGuests: string;
  images: string[];
  menuItems: Omit<ItemState, "key">[];
  additionalInfo: string;
  isPublished: boolean;
}

export const EMPTY_PACKAGE: PackageFormValues = {
  name: "",
  description: "",
  categoryId: "",
  pricePerPerson: "",
  minGuests: "10",
  images: [],
  menuItems: [{ name: "", description: "", foodCategory: "Main Course", image: "" }],
  additionalInfo: "",
  isPublished: false,
};

let counter = 0;
const nextKey = () => `item-${++counter}`;

export default function PackageForm({
  categories,
  initial = EMPTY_PACKAGE,
  packageId, base = "/manager" }: {
  base?: "/manager" | "/admin";
  categories: Pick<Category, "_id" | "name">[];
  initial?: PackageFormValues;
  packageId?: string; // present when editing
}) {
  const router = useRouter();
  const { menuItems: initialItems, ...initialFields } = initial;
  const [v, setV] = useState(initialFields);
  const [items, setItems] = useState<ItemState[]>(initialItems.map((m) => ({ ...m, key: nextKey() })));
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = <K extends keyof typeof initialFields>(k: K, val: (typeof initialFields)[K]) => setV((p) => ({ ...p, [k]: val }));

  const updateItem = (key: string, patch: Partial<ItemState>) =>
    setItems((list) => list.map((it) => (it.key === key ? { ...it, ...patch } : it)));

  function validate() {
    const e: Record<string, string> = {};
    if (v.name.trim().length < 3) e.name = "Enter a package name (at least 3 characters)";
    if (v.description.trim().length < 10) e.description = "Describe the package (at least 10 characters)";
    if (!v.categoryId) e.categoryId = "Choose a category";
    const price = Number(v.pricePerPerson);
    if (!(price > 0)) e.pricePerPerson = "Enter a price per person";
    const min = Number(v.minGuests);
    if (!Number.isInteger(min) || min < 1) e.minGuests = "Minimum guests must be a whole number";
    if (v.images.length < 1) e.images = "Add at least one image";
    if (!items.length) e.menuItems = "Add at least one menu item";
    items.forEach((it, i) => {
      if (it.name.trim().length < 2) e[`menuItems.${i}.name`] = "Item name is required";
    });
    return e;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const local = validate();
    setErrors(local);
    if (Object.keys(local).length) return toast.error("Please fix the highlighted fields");

    setLoading(true);
    const payload = {
      name: v.name.trim(),
      description: v.description.trim(),
      categoryId: v.categoryId,
      pricePerPerson: Number(v.pricePerPerson),
      minGuests: Number(v.minGuests),
      images: v.images,
      menuItems: items.map((it) => ({
        name: it.name.trim(),
        foodCategory: it.foodCategory,
        ...(it.description.trim() && { description: it.description.trim() }),
        ...(it.image && { image: it.image }),
      })),
      ...(v.additionalInfo.trim() && { additionalInfo: v.additionalInfo.trim() }),
      isPublished: v.isPublished,
    };
    try {
      await clientApi(packageId ? `${base}/packages/${packageId}` : "/manager/packages", {
        method: packageId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      toast.success(packageId ? "Package updated" : "Package created");
      router.push(`/dashboard${base}/packages`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) setErrors(err.fieldErrors);
      toast.error((err as Error).message);
      setLoading(false);
    }
  }

  const err = (k: string) => errors[k] && <p className="mt-1 text-xs text-pomegranate">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <section className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-5">
        <h2 className="text-xl font-semibold">Basics</h2>
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium">Package name</label>
          <input id="name" value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={100} className="field" />
          {err("name")}
        </div>
        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium">Description</label>
          <textarea id="description" value={v.description} onChange={(e) => set("description", e.target.value)} rows={4} maxLength={2000} className="field" />
          {err("description")}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="categoryId" className="mb-1 block text-sm font-medium">Category</label>
            <select id="categoryId" value={v.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="field">
              <option value="">Choose...</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            {err("categoryId")}
          </div>
          <div>
            <label htmlFor="price" className="mb-1 block text-sm font-medium">Price per person (৳)</label>
            <input id="price" type="number" min={1} step="any" value={v.pricePerPerson} onChange={(e) => set("pricePerPerson", e.target.value)} className="field" />
            {err("pricePerPerson")}
          </div>
          <div>
            <label htmlFor="minGuests" className="mb-1 block text-sm font-medium">Minimum guests</label>
            <input id="minGuests" type="number" min={1} value={v.minGuests} onChange={(e) => set("minGuests", e.target.value)} className="field" />
            {err("minGuests")}
          </div>
        </div>
      </section>

      <section className="rounded-[var(--radius-card)] border border-parchment bg-linen p-5">
        <ImageUploader value={v.images} onChange={(urls) => set("images", urls)} max={6} label="Package images" />
        {err("images")}
      </section>

      <section className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Menu items</h2>
          <button
            type="button"
            className="btn-outline"
            onClick={() => setItems((l) => [...l, { key: nextKey(), name: "", description: "", foodCategory: "Main Course", image: "" }])}
            disabled={items.length >= 40}
          >
            Add item
          </button>
        </div>
        {err("menuItems")}
        {items.map((it, i) => (
          <div key={it.key} className="space-y-3 rounded-[var(--radius-card)] border border-parchment bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Item {i + 1}</p>
              <button
                type="button"
                className="text-xs text-pomegranate underline disabled:opacity-40"
                disabled={items.length === 1}
                onClick={() => setItems((l) => l.filter((x) => x.key !== it.key))}
              >
                Remove
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
              <div>
                <label htmlFor={`${it.key}-name`} className="mb-1 block text-xs font-medium">Name</label>
                <input id={`${it.key}-name`} value={it.name} onChange={(e) => updateItem(it.key, { name: e.target.value })} maxLength={80} className="field" />
                {err(`menuItems.${i}.name`)}
              </div>
              <div>
                <label htmlFor={`${it.key}-cat`} className="mb-1 block text-xs font-medium">Course</label>
                <select id={`${it.key}-cat`} value={it.foodCategory} onChange={(e) => updateItem(it.key, { foodCategory: e.target.value as FoodCategory })} className="field">
                  {FOOD_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor={`${it.key}-desc`} className="mb-1 block text-xs font-medium">Short description (optional)</label>
              <input id={`${it.key}-desc`} value={it.description} onChange={(e) => updateItem(it.key, { description: e.target.value })} maxLength={300} className="field" />
            </div>
            <ImageUploader
              value={it.image ? [it.image] : []}
              onChange={(urls) => updateItem(it.key, { image: urls[0] ?? "" })}
              max={1}
              label="Item image (optional)"
            />
          </div>
        ))}
      </section>

      <section className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-5">
        <div>
          <label htmlFor="info" className="mb-1 block text-sm font-medium">Additional information (optional)</label>
          <textarea id="info" value={v.additionalInfo} onChange={(e) => set("additionalInfo", e.target.value)} rows={3} maxLength={1000} className="field" placeholder="Delivery area, setup details, dietary notes..." />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={v.isPublished} onChange={(e) => set("isPublished", e.target.checked)} />
          Publish now (visible to customers)
        </label>
      </section>

      <div className="flex gap-3">
        <button className="btn-primary" disabled={loading}>{loading ? "Saving..." : packageId ? "Save changes" : "Create package"}</button>
        <button type="button" className="btn-outline" onClick={() => router.push(`/dashboard${base}/packages`)}>Cancel</button>
      </div>
    </form>
  );
}

import Link from "next/link";
import type { Category } from "@/lib/types";

export interface Filters {
  search?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  guests?: string;
  sort?: string;
}

export default function PackageFilters({ categories, values }: { categories: Category[]; values: Filters }) {
  return (
    <form action="/packages" className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-4">
      <div>
        <label htmlFor="search" className="mb-1 block text-sm font-medium">Search</label>
        <input id="search" name="search" defaultValue={values.search} placeholder="Package or dish name" className="field" />
      </div>
      <div>
        <label htmlFor="category" className="mb-1 block text-sm font-medium">Category</label>
        <select id="category" name="category" defaultValue={values.category ?? ""} className="field">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name} ({c.packageCount})</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="minPrice" className="mb-1 block text-sm font-medium">Min ৳/person</label>
          <input id="minPrice" name="minPrice" type="number" min={0} defaultValue={values.minPrice} className="field" />
        </div>
        <div>
          <label htmlFor="maxPrice" className="mb-1 block text-sm font-medium">Max ৳/person</label>
          <input id="maxPrice" name="maxPrice" type="number" min={0} defaultValue={values.maxPrice} className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="guests" className="mb-1 block text-sm font-medium">Number of guests</label>
        <input id="guests" name="guests" type="number" min={1} defaultValue={values.guests} placeholder="Shows packages you qualify for" className="field" />
      </div>
      <div>
        <label htmlFor="sort" className="mb-1 block text-sm font-medium">Sort by</label>
        <select id="sort" name="sort" defaultValue={values.sort ?? "newest"} className="field">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>
      </div>
      <div className="flex gap-2">
        <button className="btn-primary flex-1">Apply</button>
        <Link href="/packages" className="btn-outline">Clear</Link>
      </div>
    </form>
  );
}

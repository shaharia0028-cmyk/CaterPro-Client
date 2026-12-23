"use client";

import { confirmDialog } from "@/components/ui/confirm";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ApiClientError, clientApi } from "@/lib/api-client";
import ImageUploader from "./ImageUploader";

export interface CategoryRow {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  packageCount: number;
}

function CategoryForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial: { name: string; description: string; image: string };
  submitLabel: string;
  onSubmit: (v: { name: string; description: string; image: string }) => Promise<void>;
  onCancel?: () => void;
}) {
  const [v, setV] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    if (v.name.trim().length < 2) return setErrors({ name: "Enter a name (at least 2 characters)" });
    setLoading(true);
    try {
      await onSubmit({ name: v.name.trim(), description: v.description.trim(), image: v.image });
      if (!onCancel) setV({ name: "", description: "", image: "" });
    } catch (err) {
      if (err instanceof ApiClientError) setErrors(err.fieldErrors);
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-[var(--radius-card)] border border-parchment bg-linen p-4" noValidate>
      <div>
        <label className="mb-1 block text-sm font-medium">Name</label>
        <input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} maxLength={50} className="field" />
        {errors.name && <p className="mt-1 text-xs text-pomegranate">{errors.name}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Description (optional)</label>
        <input value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} maxLength={300} className="field" />
      </div>
      <ImageUploader value={v.image ? [v.image] : []} onChange={(u) => setV({ ...v, image: u[0] ?? "" })} max={1} label="Image (optional)" />
      <div className="flex gap-2">
        <button className="btn-primary" disabled={loading}>{loading ? "Saving..." : submitLabel}</button>
        {onCancel && <button type="button" className="btn-outline" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

export default function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);

  async function call(path: string, method: string, body?: object, success?: string) {
    const res = await clientApi<{ message?: string }>(path, { method, body: body ? JSON.stringify(body) : undefined });
    toast.success(success ?? res.message ?? "Done");
    router.refresh();
  }

  const clean = (v: { name: string; description: string; image: string }) => ({
    name: v.name,
    ...(v.description && { description: v.description }),
    ...(v.image && { image: v.image }),
  });

  return (
    <div className="space-y-6">
      <details className="rounded-[var(--radius-card)] border border-parchment bg-white p-4" open={categories.length === 0}>
        <summary className="cursor-pointer font-semibold">Add a category</summary>
        <div className="mt-3">
          <CategoryForm
            initial={{ name: "", description: "", image: "" }}
            submitLabel="Create category"
            onSubmit={(v) => call("/admin/categories", "POST", clean(v), "Category created")}
          />
        </div>
      </details>

      {categories.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-parchment p-10 text-center text-ink/60">No categories yet.</p>
      ) : (
        <ul className="space-y-3">
          {categories.map((c) => (
            <li key={c._id} className="rounded-[var(--radius-card)] border border-parchment bg-white p-4">
              {editing === c._id ? (
                <CategoryForm
                  initial={{ name: c.name, description: c.description ?? "", image: c.image ?? "" }}
                  submitLabel="Save"
                  onCancel={() => setEditing(null)}
                  onSubmit={async (v) => {
                    // Send empty strings as explicit clears
                    await call(`/admin/categories/${c._id}`, "PATCH", { name: v.name, description: v.description, ...(v.image && { image: v.image }) }, "Category updated");
                    setEditing(null);
                  }}
                />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {c.name}{" "}
                      <span className={`ml-1 rounded px-2 py-0.5 text-xs ${c.isActive ? "bg-cardamom/15 text-cardamom" : "bg-ink/10 text-ink/70"}`}>
                        {c.isActive ? "Active" : "Inactive"}
                      </span>
                    </p>
                    {c.description && <p className="text-sm text-ink/70">{c.description}</p>}
                    <p className="text-xs text-ink/60">{c.packageCount} {c.packageCount === 1 ? "package" : "packages"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn-outline px-3 py-1 text-xs" onClick={() => setEditing(c._id)}>Edit</button>
                    <button
                      className="btn-outline px-3 py-1 text-xs"
                      onClick={() => call(`/admin/categories/${c._id}`, "PATCH", { isActive: !c.isActive }, c.isActive ? "Category deactivated" : "Category activated").catch((e) => toast.error(e.message))}
                    >
                      {c.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      className="btn-outline px-3 py-1 text-xs text-pomegranate"
                      onClick={async () => {
                        if (!(await confirmDialog(`Delete "${c.name}"?`))) return;
                        call(`/admin/categories/${c._id}`, "DELETE").catch((e) => toast.error(e.message));
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

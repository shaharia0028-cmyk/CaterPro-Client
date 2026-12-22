"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

function generatePassword(length = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

function Field({
  name,
  label,
  error,
  type = "text",
  required = true,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  type?: string;
  required?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      {children ?? <input id={name} name={name} type={type} required={required} className="field" />}
      {error && <p className="mt-1 text-xs text-pomegranate">{error}</p>}
    </div>
  );
}

export default function ManagerForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const res = await fetch("/api/admin/managers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) {
          setErrors(Object.fromEntries(data.errors.map((er: { field: string; message: string }) => [er.field, er.message])));
        }
        throw new Error(data.message ?? "Could not create manager");
      }
      toast.success("Manager account created");
      setCreated({ email: String(payload.email), password: String(payload.password) });
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    return (
      <div className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-6">
        <h2 className="text-xl font-semibold">Manager created</h2>
        <p className="text-sm">Share these login details with the manager. The password is shown only now.</p>
        <dl className="rounded-[var(--radius-card)] bg-white p-4 text-sm">
          <div><dt className="inline font-semibold">Email: </dt><dd className="inline">{created.email}</dd></div>
          <div><dt className="inline font-semibold">Password: </dt><dd className="inline font-mono">{created.password}</dd></div>
        </dl>
        <div className="flex gap-2">
          <button
            className="btn-outline"
            onClick={() => navigator.clipboard.writeText(`Email: ${created.email}\nPassword: ${created.password}`).then(() => toast.success("Copied"))}
          >
            Copy details
          </button>
          <button className="btn-primary" onClick={() => router.push("/dashboard/admin/managers")}>Back to managers</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-6">
      <Field name="name" label="Manager name" error={errors.name} />
      <Field name="email" label="Email" type="email" error={errors.email} />
      <Field name="businessName" label="Business name" error={errors.businessName} />
      <Field name="phone" label="Phone" required={false} error={errors.phone} />
      <Field name="address" label="Address" required={false} error={errors.address} />
      <Field name="password" label="Initial password" error={errors.password}>
        <div className="flex gap-2">
          <input
            id="password"
            name="password"
            type="text"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field font-mono"
          />
          <button type="button" className="btn-outline shrink-0" onClick={() => setPassword(generatePassword())}>
            Generate
          </button>
        </div>
      </Field>
      <button className="btn-primary w-full" disabled={loading}>
        {loading ? "Creating..." : "Create manager"}
      </button>
    </form>
  );
}

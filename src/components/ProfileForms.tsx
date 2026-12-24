"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ApiClientError, clientApi } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import type { Profile } from "@/lib/types";
import ImageUploader from "./ImageUploader";

function Err({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1 text-xs text-pomegranate">{msg}</p> : null;
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [image, setImage] = useState(profile.image ?? "");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    if (name.trim().length < 2) return setErrors({ name: "Enter your name" });
    setLoading(true);
    try {
      await clientApi("/profile", { method: "PATCH", body: JSON.stringify({ name: name.trim(), phone: phone.trim(), image }) });
      toast.success("Profile updated");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) setErrors(err.fieldErrors);
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-5" noValidate>
      <h2 className="text-xl font-semibold">Your details</h2>
      <div>
        <label className="mb-1 block text-sm font-medium">Email</label>
        <input value={profile.email} disabled className="field opacity-70" />
        <p className="mt-1 text-xs text-ink/60">Your email and role cannot be changed here.</p>
      </div>
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">Full name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="field" />
        <Err msg={errors.name} />
      </div>
      <div>
        <label htmlFor="phone" className="mb-1 block text-sm font-medium">Phone</label>
        <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+8801XXXXXXXXX" className="field" />
        <Err msg={errors.phone} />
      </div>
      <ImageUploader value={image ? [image] : []} onChange={(u) => setImage(u[0] ?? "")} max={1} label="Profile image" />
      <Err msg={errors.image} />
      <button className="btn-primary" disabled={loading}>{loading ? "Saving..." : "Save details"}</button>
    </form>
  );
}

export function BusinessForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [v, setV] = useState({
    businessName: profile.businessName ?? "",
    businessDescription: profile.businessDescription ?? "",
    address: profile.address ?? "",
    businessImage: profile.businessImage ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    if (v.businessName.trim().length < 2) return setErrors({ businessName: "Enter your business name" });
    setLoading(true);
    try {
      await clientApi("/profile/business", { method: "PATCH", body: JSON.stringify({ ...v, businessName: v.businessName.trim() }) });
      toast.success("Business details updated");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) setErrors(err.fieldErrors);
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-5" noValidate>
      <h2 className="text-xl font-semibold">Business details</h2>
      <div>
        <label htmlFor="bn" className="mb-1 block text-sm font-medium">Business name</label>
        <input id="bn" value={v.businessName} onChange={(e) => setV({ ...v, businessName: e.target.value })} maxLength={100} className="field" />
        <Err msg={errors.businessName} />
      </div>
      <div>
        <label htmlFor="bd" className="mb-1 block text-sm font-medium">About your catering business</label>
        <textarea id="bd" value={v.businessDescription} onChange={(e) => setV({ ...v, businessDescription: e.target.value })} rows={3} maxLength={500} className="field" />
      </div>
      <div>
        <label htmlFor="ba" className="mb-1 block text-sm font-medium">Address</label>
        <input id="ba" value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} maxLength={200} className="field" />
      </div>
      <ImageUploader value={v.businessImage ? [v.businessImage] : []} onChange={(u) => setV({ ...v, businessImage: u[0] ?? "" })} max={1} label="Business image" />
      <Err msg={errors.businessImage} />
      <button className="btn-primary" disabled={loading}>{loading ? "Saving..." : "Save business details"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = e.currentTarget; // currentTarget is null after await
    const f = new FormData(form);
    const current = String(f.get("current"));
    const next = String(f.get("next"));
    if (next.length < 8) return setError("New password must be at least 8 characters");
    if (next !== f.get("confirm")) return setError("New passwords do not match");
    setLoading(true);
    const { error: err } = await authClient.changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: true });
    setLoading(false);
    if (err) return setError(err.message ?? "Could not change password");
    toast.success("Password changed");
    form.reset();
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-[var(--radius-card)] border border-parchment bg-linen p-5">
      <h2 className="text-xl font-semibold">Change password</h2>
      <p className="text-xs text-ink/60">Managers: change the password the admin gave you. Accounts that sign in with Google have no password to change.</p>
      <div>
        <label htmlFor="current" className="mb-1 block text-sm font-medium">Current password</label>
        <input id="current" name="current" type="password" required autoComplete="current-password" className="field" />
      </div>
      <div>
        <label htmlFor="next" className="mb-1 block text-sm font-medium">New password</label>
        <input id="next" name="next" type="password" required minLength={8} autoComplete="new-password" className="field" />
      </div>
      <div>
        <label htmlFor="confirm" className="mb-1 block text-sm font-medium">Confirm new password</label>
        <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="field" />
      </div>
      {error && <p role="alert" className="text-sm text-pomegranate">{error}</p>}
      <button className="btn-primary" disabled={loading}>{loading ? "Changing..." : "Change password"}</button>
    </form>
  );
}

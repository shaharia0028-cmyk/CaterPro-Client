import type { Metadata } from "next";
import Link from "next/link";
import ManagerForm from "@/components/ManagerForm";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Add manager" };

export default async function NewManagerPage() {
  await requireRole("admin");
  return (
    <section className="mx-auto max-w-xl">
      <Link href="/dashboard/admin/managers" className="text-sm text-pomegranate underline">Back to managers</Link>
      <h1 className="mb-1 mt-2 text-3xl font-semibold">Add catering manager</h1>
      <p className="mb-6 text-sm text-ink/70">Managers are created only by the admin. Share the login details after creating.</p>
      <ManagerForm />
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-saffron">403</p>
      <h1 className="text-4xl font-semibold">This table is reserved</h1>
      <p className="max-w-md text-ink/70">You do not have permission to view this page, or your account is inactive.</p>
      <Link href="/" className="btn-primary">Back to home</Link>
    </main>
  );
}

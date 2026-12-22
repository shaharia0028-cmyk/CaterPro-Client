import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-saffron">404</p>
      <h1 className="text-4xl font-semibold">We could not find that page</h1>
      <p className="max-w-md text-ink/70">The page may have moved, or the link may be wrong.</p>
      <Link href="/" className="btn-primary">Back to home</Link>
    </main>
  );
}

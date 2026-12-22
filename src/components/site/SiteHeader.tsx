import Link from "next/link";
import { dashboardPath, getSession } from "@/lib/session";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Packages" },
];

export default async function SiteHeader() {
  const session = await getSession();
  const role = (session?.user as { role?: string } | undefined)?.role ?? "customer";

  const auth = session ? (
    <Link href={dashboardPath(role)} className="btn-primary">Dashboard</Link>
  ) : (
    <>
      <Link href="/login" className="btn-outline">Sign in</Link>
      <Link href="/register" className="btn-primary">Get started</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-parchment bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-serif text-2xl font-semibold text-pomegranate">CaterPro</Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium hover:text-pomegranate">{l.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">{auth}</div>

        {/* Mobile menu without JavaScript */}
        <details className="relative md:hidden">
          <summary className="btn-outline cursor-pointer list-none px-3 py-2" aria-label="Open menu">Menu</summary>
          <div className="absolute right-0 mt-2 flex w-56 flex-col gap-2 rounded-[var(--radius-card)] border border-parchment bg-paper p-3 shadow-lg">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="rounded px-2 py-1.5 text-sm font-medium hover:bg-linen">{l.label}</Link>
            ))}
            <div className="mt-1 flex flex-col gap-2 border-t border-parchment pt-3">{auth}</div>
          </div>
        </details>
      </div>
    </header>
  );
}

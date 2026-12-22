import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="mt-16 bg-cardamom text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl font-semibold">CaterPro</p>
          <p className="mt-2 max-w-xs text-sm text-paper/75">
            Find trusted caterers, book your event, and pay only after the service is delivered.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-saffron">Explore</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/packages" className="hover:underline">All packages</Link></li>
            <li><Link href="/register" className="hover:underline">Create an account</Link></li>
            <li><Link href="/login" className="hover:underline">Sign in</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-saffron">How payment works</p>
          <p className="mt-3 text-sm text-paper/75">
            Request a booking, get it confirmed, enjoy your event. Payment opens only once the catering service is completed.
          </p>
        </div>
      </div>
      <div className="border-t border-white/15 py-4 text-center text-xs text-paper/60">
        © {new Date().getFullYear()} CaterPro. All rights reserved.
      </div>
    </footer>
  );
}

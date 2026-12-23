import Link from "next/link";
import { CONTACT } from "./contact";
import Newsletter from "./Newsletter";

export default function SiteFooter() {
  return (
    <footer className="mt-16 bg-cardamom text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-2xl font-semibold">CaterPro</p>
          <p className="mt-2 max-w-xs text-sm text-paper/75">
            Find trusted caterers, book your event, and pay only after the service is delivered.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-saffron">Explore</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/packages" className="hover:underline">Catering services</Link></li>
            <li><Link href="/about" className="hover:underline">About us</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
            <li><Link href="/register" className="hover:underline">Create an account</Link></li>
            <li><Link href="/login" className="hover:underline">Sign in</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-saffron">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-paper/75">
            <li>{CONTACT.email}</li>
            <li>{CONTACT.phone}</li>
            <li>{CONTACT.address}</li>
          </ul>
          <div className="mt-3 flex gap-4 text-sm">
            <a href={CONTACT.facebook} target="_blank" rel="noreferrer" className="hover:underline">Facebook</a>
            <a href={CONTACT.instagram} target="_blank" rel="noreferrer" className="hover:underline">Instagram</a>
            <a href={CONTACT.x} target="_blank" rel="noreferrer" aria-label="X" className="hover:underline">𝕏</a>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-saffron">Newsletter</p>
          <Newsletter />
        </div>
      </div>
      <div className="border-t border-white/15 py-4 text-center text-xs text-paper/60">
        © {new Date().getFullYear()} CaterPro. All rights reserved.
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import { CONTACT } from "@/components/site/contact";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <section className="mx-auto grid max-w-5xl gap-10 px-4 py-14 md:grid-cols-2">
      <div>
        <h1 className="text-4xl font-semibold text-pomegranate">Contact us</h1>
        <p className="mt-4 text-ink/75">Questions about a booking, a payment or becoming a catering partner? Get in touch.</p>
        <ul className="mt-6 space-y-2 text-sm">
          <li><strong>Email:</strong> <a href={`mailto:${CONTACT.email}`} className="underline">{CONTACT.email}</a></li>
          <li><strong>Phone:</strong> {CONTACT.phone}</li>
          <li><strong>Address:</strong> {CONTACT.address}</li>
        </ul>
      </div>
      {/* Opens the visitor's email app; no message is stored on the server. */}
      <form action={`mailto:${CONTACT.email}`} method="post" encType="text/plain" className="space-y-3 rounded-[var(--radius-card)] border border-parchment bg-white p-5">
        <input name="Name" required placeholder="Your name" aria-label="Your name" className="field w-full" />
        <textarea name="Message" required minLength={10} rows={5} placeholder="Your message" aria-label="Your message" className="field w-full" />
        <button className="btn-primary w-full">Write email</button>
      </form>
    </section>
  );
}

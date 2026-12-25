import Link from "next/link";
import Img from "@/components/site/Img";
import Ornament from "@/components/site/Ornament";
import PackageCard from "@/components/site/PackageCard";
import Reveal from "@/components/site/Reveal";
import Stars from "@/components/Stars";
import { publicGet } from "@/lib/public-api";
import type { Category, PackageListItem, ReviewItem } from "@/lib/types";

async function load<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await publicGet<{ data: T }>(path, 60);
    return res.data;
  } catch {
    return fallback;
  }
}

const STEPS = [
  { title: "Choose a package", text: "Browse menus with clear per-person prices and minimum guest counts." },
  { title: "Send your request", text: "Share your date, place and guest count. No payment is taken yet." },
  { title: "Caterer confirms", text: "Your caterer accepts, then prepares and serves your event." },
  { title: "Pay after service", text: "Once the service is completed, pay the full amount securely online." },
];

export default async function Home() {
  const [featured, categories, reviews] = await Promise.all([
    load<PackageListItem[]>("/packages/featured", []),
    load<Category[]>("/categories", []),
    load<ReviewItem[]>("/reviews/featured?limit=6", []),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-saffron">Catering, simply planned</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight text-pomegranate md:text-5xl">
            Book a feast. Pay when it is served.
          </h1>
          <p className="mt-4 max-w-md text-ink/75">
            Discover catering packages for weddings, offices and family gatherings. Request your date today and pay only after your event is completed.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/packages" className="btn-primary">Explore catering services</Link>
            <Link href="/contact" className="btn-outline">Become a catering partner</Link>
          </div>
          <form action="/packages" className="mt-6 flex max-w-md gap-2">
            <input name="search" placeholder="Try biryani, iftar, buffet..." className="field" aria-label="Search packages" />
            <button className="btn-primary shrink-0">Search</button>
          </form>
          {categories.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.slice(0, 4).map((c) => (
                <Link
                  key={c._id}
                  href={`/packages?category=${c._id}`}
                  className="rounded-full border border-parchment bg-white px-3 py-1 text-xs font-medium hover:bg-linen"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Decorative printed menu card */}
        <Reveal>
          {featured[0]?.image && (
            <Img src={featured[0].image} alt={featured[0].name} className="mb-6 aspect-[16/9] w-full rounded-[var(--radius-card)] object-cover shadow-lg" />
          )}
          <div aria-hidden="true" className="mx-auto w-full max-w-sm rotate-1 rounded-[var(--radius-card)] border border-parchment bg-linen p-6 shadow-lg">
            <p className="text-center font-serif text-xl font-semibold text-pomegranate">Your Event Menu</p>
            <div className="my-3"><Ornament /></div>
            {[
              ["Starter", "Chicken roast"],
              ["Main course", "Kacchi biryani"],
              ["Side", "Mixed vegetable"],
              ["Dessert", "Firni"],
              ["Beverage", "Borhani"],
            ].map(([course, dish]) => (
              <div key={course} className="leader py-1.5 text-sm">
                <span className="text-ink/60">{course}</span>
                <span className="leader-dots" />
                <span className="font-medium">{dish}</span>
              </div>
            ))}
            <p className="mt-4 text-center text-xs uppercase tracking-widest text-cardamom">Priced per person · Pay after service</p>
          </div>
        </Reveal>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <Reveal>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-semibold">Featured packages</h2>
              <p className="text-sm text-ink/60">Fresh from our caterers</p>
            </div>
            <Link href="/packages" className="text-sm font-semibold text-pomegranate underline">View all</Link>
          </div>
        </Reveal>
        {featured.length ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <Reveal key={p._id} delay={i * 0.05}><PackageCard p={p} /></Reveal>
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-[var(--radius-card)] border border-dashed border-parchment p-10 text-center text-ink/60">
            Packages will appear here soon.
          </p>
        )}
      </section>

      <div className="mx-auto max-w-6xl px-4 py-6"><Ornament /></div>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-6">
          <Reveal><h2 className="text-3xl font-semibold">Browse by occasion</h2></Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => (
              <Reveal key={c._id} delay={i * 0.04}>
                <Link
                  href={`/packages?category=${c._id}`}
                  className="block h-full rounded-[var(--radius-card)] border border-parchment bg-linen p-5 transition hover:-translate-y-1 hover:border-pomegranate hover:shadow-md"
                >
                  {c.image && <Img src={c.image} alt="" className="mb-3 aspect-[16/9] w-full rounded object-cover" />}
                  <h3 className="text-xl font-semibold text-cardamom">{c.name}</h3>
                  {c.description && <p className="mt-1 line-clamp-2 text-sm text-ink/70">{c.description}</p>}
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-pomegranate">
                    {c.packageCount} {c.packageCount === 1 ? "package" : "packages"}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Why choose us */}
      <section className="mx-auto mt-10 max-w-6xl px-4">
        <h2 className="text-center text-3xl font-semibold">Why choose CaterPro?</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {["Verified catering partners", "Flexible catering packages", "Transparent pricing", "Easy booking management", "Secure online payments"].map((t) => (
            <p key={t} className="rounded-[var(--radius-card)] border border-parchment bg-white p-5 text-center font-semibold text-cardamom">{t}</p>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-10 bg-linen py-14">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className="text-center text-3xl font-semibold">How CaterPro works</h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-sm text-ink/70">
              Simple steps, and you never pay before your event is served.
            </p>
          </Reveal>
          <ol className="mt-8 grid gap-6 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.06}>
                <li className="h-full list-none rounded-[var(--radius-card)] border border-parchment bg-paper p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-pomegranate font-serif text-lg font-semibold text-paper">
                    {i + 1}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1 text-sm text-ink/70">{s.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Testimonials (shown only when real reviews exist) */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <Reveal><h2 className="text-center text-3xl font-semibold">What our customers say</h2></Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {reviews.map((r, i) => (
              <Reveal key={r._id} delay={i * 0.05}>
                <figure className="flex h-full flex-col rounded-[var(--radius-card)] border border-parchment bg-white p-5">
                  <Stars value={r.rating} className="text-xl" />
                  <blockquote className="mt-3 flex-1 text-sm text-ink/80">&ldquo;{r.comment}&rdquo;</blockquote>
                  <figcaption className="mt-4 text-sm">
                    <span className="font-semibold">{r.name}</span>
                    {r.packageName && <span className="text-ink/60"> · {r.packageName}</span>}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <Reveal>
          <div className="rounded-[var(--radius-card)] bg-pomegranate p-10 text-center text-paper">
            <h2 className="text-3xl font-semibold">Run a catering business?</h2>
            <p className="mx-auto mt-2 max-w-md text-paper/80">Join CaterPro as a catering partner to publish your packages and manage bookings in one place.</p>
            <Link href="/contact" className="mt-5 inline-flex rounded-[var(--radius-card)] bg-saffron px-6 py-3 font-semibold text-ink hover:brightness-95">
              Become a catering partner
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}

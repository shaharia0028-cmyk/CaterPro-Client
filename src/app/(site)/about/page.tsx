import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "About Us" };

const VALUES = [
  ["Clear pricing", "Every package shows a fixed price per person and the full menu before you book."],
  ["Organised bookings", "Requests, confirmations and event progress stay in one place."],
  ["Pay after service", "You pay online only after the caterer marks your event as completed."],
];

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14">
      <h1 className="text-4xl font-semibold text-pomegranate">About CaterPro</h1>
      <p className="mt-4 max-w-2xl text-ink/75">
        CaterPro connects people planning weddings, office meals and family gatherings with catering businesses, so you can compare menus and book without chasing several phone numbers.
      </p>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {VALUES.map(([title, text]) => (
          <Card key={title} className="bg-linen">
            <CardTitle>{title}</CardTitle>
            <p className="mt-2 text-sm text-ink/70">{text}</p>
          </Card>
        ))}
      </div>
      <Button asChild className="mt-8">
        <Link href="/packages">Explore catering services</Link>
      </Button>
    </section>
  );
}

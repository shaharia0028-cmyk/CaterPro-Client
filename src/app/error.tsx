"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-semibold text-pomegranate">Something went wrong</h1>
      <p className="mt-2 text-ink/70">We could not load this page. Please try again in a moment.</p>
      <div className="mt-6 flex gap-3">
        <button className="btn-primary" onClick={() => reset()}>Try again</button>
        <Link href="/" className="btn-outline">Back to home</Link>
      </div>
    </div>
  );
}

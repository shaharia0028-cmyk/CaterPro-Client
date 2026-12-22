"use client";

import { signIn } from "@/lib/auth-client";

export default function GoogleButton({ next = "/dashboard" }: { next?: string }) {
  return (
    <button
      type="button"
      className="btn-outline w-full"
      onClick={() => signIn.social({ provider: "google", callbackURL: next })}
    >
      Continue with Google
    </button>
  );
}

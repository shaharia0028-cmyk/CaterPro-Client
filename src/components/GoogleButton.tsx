"use client";

import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";

export default function GoogleButton({ next = "/dashboard" }: { next?: string }) {
  return (
    <button
      type="button"
      className="btn-outline w-full"
      onClick={async () => {
        const { error } = await signIn.social({ provider: "google", callbackURL: next });
        if (error) toast.error(error.message ?? "Google sign-in failed");
      }}
    >
      Continue with Google
    </button>
  );
}

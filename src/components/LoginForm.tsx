"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";
import GoogleButton from "./GoogleButton";

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const { error } = await signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setLoading(false);
    if (error) {
      toast.error(error.message ?? "Login failed");
      return setError(error.message ?? "Login failed");
    }
    toast.success("Signed in");
    router.push(next);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="field" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={8} className="field" />
        </div>
        {error && <p role="alert" className="text-sm text-pomegranate">{error}</p>}
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <div className="text-center text-xs uppercase tracking-wide text-ink/50">or</div>
      <GoogleButton next={next} />
      <p className="text-center text-sm">
        New to CaterPro?{" "}
        <Link href="/register" className="font-semibold text-pomegranate underline">Create an account</Link>
      </p>
    </div>
  );
}

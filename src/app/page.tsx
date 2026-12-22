import Link from "next/link";
import { getSession } from "@/lib/session";

export default async function Home() {
  const session = await getSession();
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-5xl font-semibold text-pomegranate">CaterPro</h1>
      <p className="max-w-lg text-ink/70">
        Home page placeholder. The real landing page, package listing and details come after the auth foundation.
      </p>
      <div className="flex gap-3">
        {session ? (
          <Link href="/dashboard" className="btn-primary">Go to dashboard</Link>
        ) : (
          <>
            <Link href="/login" className="btn-primary">Sign in</Link>
            <Link href="/register" className="btn-outline">Create account</Link>
          </>
        )}
      </div>
    </main>
  );
}

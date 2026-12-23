import Link from "next/link";
import PackageCard from "@/components/site/PackageCard";
import WishlistButton from "@/components/WishlistButton";
import { serverApi } from "@/lib/api";
import { requireRole } from "@/lib/session";
import type { PackageListItem } from "@/lib/types";

export default async function WishlistPage() {
  await requireRole("customer");
  const { data } = await serverApi<{ data: PackageListItem[] }>("/wishlist");

  return (
    <div>
      <h1 className="text-3xl font-semibold">My wishlist</h1>
      {data.length === 0 ? (
        <p className="mt-4 text-ink/70">
          No saved packages yet. <Link href="/packages" className="underline">Browse packages</Link>
        </p>
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((p) => (
            <li key={p._id} className="flex flex-col gap-2">
              <PackageCard p={p} />
              <WishlistButton packageId={p._id} initialSaved />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import Link from "next/link";
import { formatBDT } from "@/lib/format";
import type { PackageListItem } from "@/lib/types";
import Img from "./Img";

export default function PackageCard({ p }: { p: PackageListItem }) {
  const href = `/packages/${p._id}`;
  const caterer = p.manager?.businessName ?? p.manager?.name;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-parchment bg-white transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-linen" tabIndex={-1} aria-hidden="true">
        {p.image && <Img src={p.image} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />}
        {p.category && (
          <span className="absolute left-3 top-3 rounded bg-paper/95 px-2 py-1 text-xs font-semibold text-pomegranate">
            {p.category.name}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-xl font-semibold leading-snug">
          <Link href={href} className="hover:text-pomegranate">{p.name}</Link>
        </h3>
        {caterer && <p className="mt-0.5 text-xs text-ink/60">by {caterer}</p>}

        {p.description && <p className="mt-2 line-clamp-2 text-sm text-ink/70">{p.description}</p>}

        <div className="leader mt-3 text-sm">
          <span>Per person</span>
          <span className="leader-dots" />
          <span className="text-lg font-semibold text-pomegranate">{formatBDT(p.pricePerPerson)}</span>
        </div>
        <p className="mt-1 text-xs text-ink/60">Minimum {p.minGuests} guests</p>

        {p.menuPreview && p.menuPreview.length > 0 && (
          <p className="mt-3 line-clamp-2 text-sm text-ink/70">
            {p.menuPreview.join(" · ")}
            {p.menuItemsCount > p.menuPreview.length && ` · +${p.menuItemsCount - p.menuPreview.length} more`}
          </p>
        )}

        <div className="mt-auto pt-4">
          <Link href={href} className="btn-outline w-full">View details</Link>
        </div>
      </div>
    </article>
  );
}

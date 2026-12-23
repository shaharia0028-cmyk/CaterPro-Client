"use client";

import Link from "next/link";
import SignOutButton from "@/components/SignOutButton";
import Img from "./Img";

export default function UserMenu({ name, image, dashboard }: { name: string; image?: string | null; dashboard: string }) {
  return (
    <details className="relative">
      <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center overflow-hidden rounded-full border border-parchment bg-linen font-semibold text-pomegranate" aria-label="Account menu">
        {image ? <Img src={image} alt="" className="h-full w-full object-cover" /> : name.charAt(0).toUpperCase()}
      </summary>
      <div
        className="absolute right-0 z-40 mt-2 flex w-52 flex-col gap-1 rounded-[var(--radius-card)] border border-parchment bg-paper p-3 shadow-lg"
        onClick={(e) => e.currentTarget.parentElement?.removeAttribute("open")}
      >
        <p className="truncate px-2 text-sm font-semibold">{name}</p>
        <Link href={dashboard} className="rounded px-2 py-1.5 text-sm hover:bg-linen">Dashboard</Link>
        <Link href="/dashboard/profile" className="rounded px-2 py-1.5 text-sm hover:bg-linen">Profile</Link>
        <SignOutButton />
      </div>
    </details>
  );
}

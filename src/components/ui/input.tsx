import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn("w-full rounded-[var(--radius-card)] border border-parchment bg-white px-3.5 py-2.5 text-sm outline-none focus-visible:border-pomegranate focus-visible:ring-2 focus-visible:ring-pomegranate/20", className)}
      {...props}
    />
  );
}

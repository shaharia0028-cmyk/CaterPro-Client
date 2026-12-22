import type { Metadata } from "next";
import BookingsList from "@/components/bookings/BookingsList";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Bookings" };

export default async function Page({ searchParams }: PageProps<"/dashboard/admin/bookings">) {
  await requireRole("admin");
  return <BookingsList role="admin" basePath="/dashboard/admin/bookings" searchParams={await searchParams} />;
}

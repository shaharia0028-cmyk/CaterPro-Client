import type { Metadata } from "next";
import BookingsList from "@/components/bookings/BookingsList";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Bookings" };

export default async function Page({ searchParams }: PageProps<"/dashboard/customer/bookings">) {
  await requireRole("customer");
  return <BookingsList role="customer" basePath="/dashboard/customer/bookings" searchParams={await searchParams} />;
}

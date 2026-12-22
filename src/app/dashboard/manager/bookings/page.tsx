import type { Metadata } from "next";
import BookingsList from "@/components/bookings/BookingsList";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Bookings" };

export default async function Page({ searchParams }: PageProps<"/dashboard/manager/bookings">) {
  await requireRole("manager");
  return <BookingsList role="manager" basePath="/dashboard/manager/bookings" searchParams={await searchParams} />;
}

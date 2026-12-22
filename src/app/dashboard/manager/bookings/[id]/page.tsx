import type { Metadata } from "next";
import BookingDetailView from "@/components/bookings/BookingDetailView";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Booking details" };

export default async function Page({ params }: PageProps<"/dashboard/manager/bookings/[id]">) {
  await requireRole("manager");
  const { id } = await params;
  return <BookingDetailView role="manager" id={id} backHref="/dashboard/manager/bookings" />;
}

import type { Metadata } from "next";
import BookingDetailView from "@/components/bookings/BookingDetailView";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Booking details" };

export default async function Page({ params }: PageProps<"/dashboard/customer/bookings/[id]">) {
  await requireRole("customer");
  const { id } = await params;
  return <BookingDetailView role="customer" id={id} backHref="/dashboard/customer/bookings" />;
}

import type { Metadata } from "next";
import BookingDetailView from "@/components/bookings/BookingDetailView";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Booking details" };

export default async function Page({ params }: PageProps<"/dashboard/admin/bookings/[id]">) {
  await requireRole("admin");
  const { id } = await params;
  return <BookingDetailView role="admin" id={id} backHref="/dashboard/admin/bookings" />;
}

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { formatDate } from "@/lib/format";
import type { BookingDetail } from "@/lib/types";

/** jsPDF's built-in fonts have no ৳ sign, so amounts are written as BDT. */
const money = (n: number) => `BDT ${Math.round(n).toLocaleString("en-US")}`;

export default function QuotationButton({ booking: b }: { booking: BookingDetail }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      const ref = b._id.slice(-6).toUpperCase();
      let y = 20;

      const line = (text: string, size = 11, bold = false) => {
        doc.setFontSize(size);
        doc.setFont("helvetica", bold ? "bold" : "normal");
        for (const part of doc.splitTextToSize(text, 180) as string[]) {
          if (y > 280) {
            doc.addPage();
            y = 20;
          }
          doc.text(part, 15, y);
          y += size * 0.55;
        }
      };

      line("CaterPro", 22, true);
      line(`Catering Quotation #${ref}`, 14);
      y += 6;
      line(`Caterer: ${b.manager?.businessName ?? b.manager?.name ?? "-"}`);
      if (b.manager?.phone) line(`Caterer phone: ${b.manager.phone}`);
      line(`Status: ${b.bookingStatus} (payment: ${b.paymentStatus})`);
      y += 6;
      line("Event", 13, true);
      line(`Package: ${b.packageSnapshot.name}`);
      line(`Type: ${b.eventType}`);
      line(`Date: ${formatDate(b.eventDate)}`);
      line(`Location: ${b.location}`);
      if (b.specialInstructions) line(`Notes: ${b.specialInstructions}`);
      y += 6;
      line("Menu", 13, true);
      for (const m of b.packageSnapshot.menuItems) line(`- ${m.name} (${m.foodCategory})`);
      y += 6;
      line("Price", 13, true);
      line(`Guests: ${b.guestCount}`);
      line(`Price per person: ${money(b.packageSnapshot.pricePerPerson)}`);
      line(`Total: ${money(b.totalAmount)}`, 13, true);

      doc.save(`CaterPro-quotation-${ref}.pdf`);
    } catch {
      toast.error("Could not create the PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={download} disabled={busy} className="btn-outline">
      {busy ? "Preparing…" : "Download quotation (PDF)"}
    </button>
  );
}

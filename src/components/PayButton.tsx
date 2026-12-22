"use client";

import { useState } from "react";
import { toast } from "sonner";
import { clientApi } from "@/lib/api-client";
import { formatBDT } from "@/lib/format";

export default function PayButton({ bookingId, amount, retry }: { bookingId: string; amount: number; retry?: boolean }) {
  const [loading, setLoading] = useState(false);

  async function pay() {
    setLoading(true);
    try {
      // Only the booking id is sent. The amount is read from the booking on the server.
      const res = await clientApi<{ data: { gatewayUrl: string } }>("/payments/initiate", {
        method: "POST",
        body: JSON.stringify({ bookingId }),
      });
      window.location.href = res.data.gatewayUrl;
    } catch (e) {
      toast.error((e as Error).message);
      setLoading(false);
    }
  }

  return (
    <button className="btn-primary" onClick={pay} disabled={loading}>
      {loading ? "Opening secure payment..." : retry ? `Try payment again (${formatBDT(amount)})` : `Pay ${formatBDT(amount)} now`}
    </button>
  );
}

"use client";

import { confirmDialog } from "@/components/ui/confirm";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { clientApi } from "@/lib/api-client";
import type { BookingStatus } from "@/lib/types";

function useAction() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function run(fn: () => Promise<unknown>, success: string) {
    setLoading(true);
    try {
      await fn();
      toast.success(success);
      router.refresh();
      return true;
    } catch (e) {
      toast.error((e as Error).message);
      return false;
    } finally {
      setLoading(false);
    }
  }
  return { loading, run };
}

export function CustomerActions({ id, status }: { id: string; status: BookingStatus }) {
  const { loading, run } = useAction();
  if (status !== "Pending") return null;
  return (
    <button
      className="btn-outline"
      disabled={loading}
      onClick={async () => {
        if (!(await confirmDialog("Cancel this booking request?"))) return;
        run(() => clientApi(`/bookings/${id}/cancel`, { method: "PATCH" }), "Booking cancelled");
      }}
    >
      {loading ? "Cancelling..." : "Cancel request"}
    </button>
  );
}

const NEXT: Partial<Record<BookingStatus, { to: BookingStatus; label: string; confirm: string }>> = {
  Confirmed: { to: "Preparation", label: "Start preparation", confirm: "Start preparing this event?" },
  Preparation: { to: "In Progress", label: "Start serving", confirm: "Mark the service as in progress?" },
  "In Progress": { to: "Completed", label: "Mark completed", confirm: "Mark this event as completed? The customer will be able to pay." },
};

export function ManagerActions({ id, status }: { id: string; status: BookingStatus }) {
  const { loading, run } = useAction();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  const update = (to: BookingStatus, body: object = {}) =>
    run(() => clientApi(`/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status: to, ...body }) }), `Status: ${to}`);

  if (status === "Pending") {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={loading} onClick={async () => (await confirmDialog("Accept this booking?")) && update("Confirmed")}>
            Accept request
          </button>
          <button className="btn-outline" disabled={loading} onClick={() => setRejecting((v) => !v)}>Reject</button>
        </div>
        {rejecting && (
          <div className="space-y-2 rounded-[var(--radius-card)] border border-parchment bg-linen p-3">
            <label htmlFor="reason" className="block text-sm font-medium">Reason for rejecting (shown to the customer)</label>
            <textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={300} className="field" />
            <button
              className="btn-primary"
              disabled={loading || reason.trim().length < 3}
              onClick={() => update("Rejected", { reason: reason.trim() })}
            >
              Confirm rejection
            </button>
          </div>
        )}
      </div>
    );
  }

  const next = NEXT[status];
  if (!next) return null;
  return (
    <button className="btn-primary" disabled={loading} onClick={async () => (await confirmDialog(next.confirm)) && update(next.to)}>
      {loading ? "Updating..." : next.label}
    </button>
  );
}

export function ReportIssue({ id }: { id: string }) {
  const { loading, run } = useAction();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");

  return (
    <div className="space-y-2">
      <button className="text-sm text-pomegranate underline" onClick={() => setOpen((v) => !v)}>Report an issue</button>
      {open && (
        <div className="space-y-2 rounded-[var(--radius-card)] border border-parchment bg-linen p-3">
          <label htmlFor="issue" className="block text-sm font-medium">What went wrong? The admin will review it.</label>
          <textarea id="issue" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={300} className="field" />
          <button
            className="btn-primary"
            disabled={loading || reason.trim().length < 5}
            onClick={async () => {
              const ok = await run(
                () => clientApi(`/bookings/${id}/report`, { method: "PATCH", body: JSON.stringify({ reason: reason.trim() }) }),
                "Report sent to the admin",
              );
              if (ok) setOpen(false);
            }}
          >
            Send report
          </button>
        </div>
      )}
    </div>
  );
}

export function AdminActions({
  id,
  status,
  paid,
  flagged,
}: {
  id: string;
  status: BookingStatus;
  paid: boolean;
  flagged: boolean;
}) {
  const { loading, run } = useAction();
  const [flagReason, setFlagReason] = useState("");
  const [note, setNote] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const canCancel = !["Completed", "Rejected", "Cancelled"].includes(status) && !paid;

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-[var(--radius-card)] border border-parchment bg-linen p-3">
        <p className="text-sm font-medium">{flagged ? "This booking is flagged" : "Flag this booking as an issue or suspected fraud"}</p>
        {!flagged && (
          <input value={flagReason} onChange={(e) => setFlagReason(e.target.value)} placeholder="Reason" maxLength={300} className="field" />
        )}
        <button
          className="btn-outline"
          disabled={loading || (!flagged && flagReason.trim().length < 3)}
          onClick={() =>
            run(
              () =>
                clientApi(`/admin/bookings/${id}/flag`, {
                  method: "PATCH",
                  body: JSON.stringify(flagged ? { flagged: false } : { flagged: true, reason: flagReason.trim() }),
                }),
              flagged ? "Flag removed" : "Booking flagged",
            )
          }
        >
          {flagged ? "Remove flag" : "Flag booking"}
        </button>
      </div>

      {canCancel && (
        <div className="space-y-2">
          <button className="btn-outline" onClick={() => setCancelling((v) => !v)}>Cancel booking as admin</button>
          {cancelling && (
            <div className="space-y-2 rounded-[var(--radius-card)] border border-parchment bg-linen p-3">
              <label htmlFor="note" className="block text-sm font-medium">Note (sent to the customer and manager)</label>
              <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} className="field" />
              <button
                className="btn-primary"
                disabled={loading || note.trim().length < 3}
                onClick={async () => (await confirmDialog("Cancel this booking?")) && run(() => clientApi(`/admin/bookings/${id}/cancel`, { method: "PATCH", body: JSON.stringify({ note: note.trim() }) }), "Booking cancelled")}
              >
                Confirm cancellation
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

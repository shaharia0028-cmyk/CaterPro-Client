"use client";

import * as Dialog from "@radix-ui/react-alert-dialog";
import { useEffect, useState } from "react";
import { Button } from "./button";

type Request = { message: string; resolve: (ok: boolean) => void };
let open: ((r: Request) => void) | null = null;

/** Replacement for window.confirm() using a shadcn-style alert dialog. */
export function confirmDialog(message: string) {
  return new Promise<boolean>((resolve) => (open ? open({ message, resolve }) : resolve(false)));
}

export function ConfirmHost() {
  const [request, setRequest] = useState<Request | null>(null);

  useEffect(() => {
    open = setRequest;
    return () => {
      open = null;
    };
  }, []);

  function close(ok: boolean) {
    request?.resolve(ok);
    setRequest(null);
  }

  return (
    <Dialog.Root open={request !== null} onOpenChange={(o) => !o && close(false)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-card)] border border-parchment bg-paper p-5 shadow-xl">
          <Dialog.Title className="text-xl font-semibold">Please confirm</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-ink/80">{request?.message}</Dialog.Description>
          <div className="mt-5 flex justify-end gap-2">
            <Dialog.Cancel asChild>
              <Button variant="outline">Go back</Button>
            </Dialog.Cancel>
            <Button onClick={() => close(true)}>Confirm</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

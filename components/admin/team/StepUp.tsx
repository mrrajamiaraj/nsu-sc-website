"use client";

import { useState, useTransition, type ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { Modal } from "@/components/admin/Modal";
import { buttonClass } from "@/components/admin/ui/Backstage";
import { FIELD } from "@/components/admin/ui/field";
import { confirmMfa } from "@/app/admin/dashboard/team/actions";
import { cn } from "@/lib/utils";

/**
 * Changes to other admins need the authenticator code entered in the last 15 minutes. When an
 * action answers { stepUp: true }, `ask(retry)` opens this dialog; a good code refreshes the
 * session and `retry` runs the action again.
 */
export function useStepUp(why = "Changes to other admins need a fresh code."): { ask: (retry: () => void) => void; dialog: ReactNode } {
  const [retry, setRetry] = useState<null | (() => void)>(null);
  const dialog = (
    <StepUpDialog
      open={retry !== null}
      why={why}
      onClose={() => setRetry(null)}
      onConfirmed={() => {
        const again = retry;
        setRetry(null);
        again?.();
      }}
    />
  );
  return { ask: (fn) => setRetry(() => fn), dialog };
}

function StepUpDialog({ open, why, onClose, onConfirmed }: { open: boolean; why: string; onClose: () => void; onConfirmed: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const submit = () =>
    start(async () => {
      const r = await confirmMfa(code);
      if (r.error) {
        setError(r.error);
        return;
      }
      setCode("");
      setError(null);
      onConfirmed();
    });

  return (
    <Modal open={open} onClose={onClose} title="Confirm it's you">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="space-y-4"
      >
        <p className="flex gap-2 text-[14px] leading-relaxed text-ink/75">
          <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          {why} Enter the 6-digit code from your authenticator app.
        </p>
        <label htmlFor="stepup-code" className="sr-only">
          Authenticator code
        </label>
        <input
          id="stepup-code"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, "").slice(0, 7))}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "stepup-error" : undefined}
          className={cn(FIELD, "h-12 text-center font-mono text-xl tracking-[0.4em]")}
        />
        {error && (
          <p id="stepup-error" role="alert" className="text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={buttonClass("secondary")}>
            Cancel
          </button>
          <button type="submit" disabled={pending || code.replace(/\s/g, "").length !== 6} className={buttonClass("primary")}>
            {pending ? "Checking…" : "Confirm"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

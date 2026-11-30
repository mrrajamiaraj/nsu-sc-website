"use client";

import { useEffect, useState, useTransition } from "react";
import { useFormState } from "react-dom";
import { logoutAction } from "@/lib/auth-actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { startEnrolment, verifyCode, type MfaState } from "./actions";

const button =
  "min-h-[44px] w-full rounded-xl border border-hi/15 px-5 text-[15px] font-semibold hover:bg-hi/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60";

export function MfaForm({ enrolled, next }: { enrolled: boolean; next: string }) {
  const [state, formAction] = useFormState(verifyCode, {} as MfaState);
  const [enrol, setEnrol] = useState<MfaState["enrol"]>();
  const [startError, setStartError] = useState<string>();
  const [starting, startTransition] = useTransition();

  // A full load, so the admin pages see the upgraded session cookies.
  useEffect(() => {
    if (state.done) window.location.assign(state.done);
  }, [state.done]);

  const begin = () =>
    startTransition(async () => {
      const result = await startEnrolment();
      setStartError(result.error);
      setEnrol(result.enrol);
    });

  const needsSetup = !enrolled && !enrol;

  return (
    <div className="mt-6 space-y-5">
      {needsSetup ? (
        <>
          <ol className="list-decimal space-y-1 pl-5 text-[14px] text-ink/75">
            <li>Install an authenticator app on your phone (Google Authenticator, Microsoft Authenticator or 1Password).</li>
            <li>Press the button below and scan the QR code with the app.</li>
            <li>Enter the 6-digit code the app shows.</li>
          </ol>
          <button type="button" onClick={begin} disabled={starting} className={button}>
            {starting ? "Starting…" : "Show the QR code"}
          </button>
          {startError && <p role="alert" className="text-sm text-[#ffb3a9]">{startError}</p>}
        </>
      ) : (
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="next" value={next} />
          {enrol && (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- an SVG data URL from Supabase */}
              <img src={enrol.qr} alt="QR code to scan with your authenticator app" width={200} height={200} className="mx-auto rounded-lg bg-white p-2" />
              <p className="text-center text-[13px] text-ink/60">
                Can&apos;t scan? Enter this key in the app instead:
                <code className="mt-1 block select-all break-all font-mono text-[13px] text-ink/85">{enrol.secret}</code>
              </p>
              <input type="hidden" name="factorId" value={enrol.factorId} />
            </div>
          )}
          <div>
            <label htmlFor="code" className="mb-1.5 block text-[13px] font-semibold text-ink/80">
              6-digit code
            </label>
            <input
              id="code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,7}"
              maxLength={7}
              required
              autoFocus
              aria-describedby={state.error ? "code-error" : undefined}
              className="min-h-[44px] w-full rounded-xl border border-hi/15 bg-hi/5 px-4 text-center font-mono text-[20px] tracking-[0.3em] text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            {state.error && (
              <p id="code-error" role="alert" className="mt-1.5 text-sm text-[#ffb3a9]">
                {state.error}
              </p>
            )}
          </div>
          <SubmitButton className="w-full" pendingLabel="Checking…">
            Continue
          </SubmitButton>
        </form>
      )}
      <form action={logoutAction}>
        <button type="submit" className="w-full text-center text-[13px] text-ink/60 underline-offset-4 hover:text-hi hover:underline">
          Log out
        </button>
      </form>
      {!enrolled && <p className="text-[12px] text-ink/50">Lost the phone later? Another admin can reset it in Supabase (Authentication &gt; Users &gt; the account &gt; remove MFA factor).</p>}
    </div>
  );
}

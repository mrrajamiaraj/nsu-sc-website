"use client";

import Link from "next/link";
import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Turnstile } from "@/components/auth/Turnstile";
import { cn } from "@/lib/utils";
import { field, floodButton, floodError, floodLabel, floodNotice, focusRing } from "./Scenery";

type ForgotAction = (prev: { message?: string; error?: string }, formData: FormData) => Promise<{ message?: string; error?: string }>;
type ResetAction = (prev: { error?: string }, formData: FormData) => Promise<{ error?: string }>;

function Submit({ children, pending: pendingLabel }: { children: string; pending: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={floodButton}>
      {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
      {pending ? pendingLabel : children}
    </button>
  );
}

function BackToLogin() {
  return (
    <div className="mt-6 border-t border-white/10 pt-4 text-[14px]">
      <Link href="/admin/login" className={cn("tap-target rounded text-[#f4f1ea]/65 hover:text-[#f4f1ea]", focusRing)}>
        ← Back to sign in
      </Link>
    </div>
  );
}

/** "Forgot password": the admin's email, and a link by email if it's an admin account. */
export function ForgotForm({ action }: { action: ForgotAction }) {
  const [state, formAction] = useFormState(action, {});
  return (
    <>
      {state.message ? (
        <p role="status" className={cn(floodNotice, "mt-6")}>
          {state.message}
        </p>
      ) : (
        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className={floodLabel}>
              Email address
            </label>
            <div className="relative">
              <Mail aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#f4f1ea]/45" />
              <input id="email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required className={cn(field, "border-white/10")} />
            </div>
          </div>
          <Turnstile resetKey={state} />
          {state.error && (
            <p role="alert" className={floodError}>
              {state.error}
            </p>
          )}
          <Submit pending="Sending…">Send the link</Submit>
        </form>
      )}
      <BackToLogin />
    </>
  );
}

/** "Choose a password": new password twice, at least 12 characters (the server checks too). */
export function ResetForm({ action }: { action: ResetAction }) {
  const [state, formAction] = useFormState(action, {});
  const [show, setShow] = useState(false);
  const input = (id: string, label: string, extra?: string) => (
    <div>
      <label htmlFor={id} className={floodLabel}>
        {label}
      </label>
      <div className="relative">
        <Lock aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#f4f1ea]/45" />
        <input id={id} name={id} type={show ? "text" : "password"} required minLength={12} autoComplete="new-password" className={cn(field, "border-white/10 pr-12")} />
        {id === "password" && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide passwords" : "Show passwords"}
            aria-pressed={show}
            className={cn("absolute inset-y-0 right-1 my-auto flex h-10 w-10 items-center justify-center rounded-lg text-[#f4f1ea]/60 hover:text-[#f4f1ea]", focusRing)}
          >
            {show ? <EyeOff aria-hidden className="h-[18px] w-[18px]" /> : <Eye aria-hidden className="h-[18px] w-[18px]" />}
          </button>
        )}
      </div>
      {extra && <p className="mt-1.5 text-[13px] text-[#f4f1ea]/55">{extra}</p>}
    </div>
  );
  return (
    <>
      <form action={formAction} className="mt-6 space-y-4">
        {input("password", "New password", "At least 12 characters. A few unrelated words work well.")}
        {input("confirmPassword", "Type it again")}
        {state.error && (
          <p role="alert" className={floodError}>
            {state.error}
          </p>
        )}
        <Submit pending="Saving…">Save password</Submit>
      </form>
      <BackToLogin />
    </>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Eye, EyeOff, Loader2, Lock, Mail, MailCheck, User } from "lucide-react";
import { Turnstile } from "@/components/auth/Turnstile";
import { cn } from "@/lib/utils";
import { SECTIONS, SECTION_HELP, SECTION_LABEL } from "@/lib/admin/permissions";
import type { RequestState } from "@/app/admin/request-access/actions";
import { field, floodButton, floodError, floodLabel, floodNotice, focusRing } from "./Scenery";

type Member = { id: string; name: string; designation: string | null };

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={floodButton}>
      {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
      {pending ? "Sending…" : "Send request"}
    </button>
  );
}

const hint = "mt-1.5 text-[13px] text-[#f4f1ea]/55";
const fieldError = "mt-1.5 text-[13px] text-[#ffb3a9]";
const plain = "block w-full rounded-[10px] border border-white/10 bg-[#0b1a18] px-4 text-[16px] text-[#f4f1ea] placeholder:text-[#f4f1ea]/40 focus:border-[#3fcfca] focus:outline-none focus:shadow-[0_0_0_3px_rgba(63,207,202,0.18)]";

/** The request form: who you are, which sections you need and why. */
export function RequestAccessForm({ action, members }: { action: (prev: RequestState | undefined, formData: FormData) => Promise<RequestState>; members: Member[] }) {
  const [state, formAction] = useFormState(action, {});
  const [show, setShow] = useState(false);
  const [memberId, setMemberId] = useState("");
  const [reason, setReason] = useState("");
  const errors = state.fieldErrors ?? {};
  const picked = members.find((m) => m.id === memberId);

  if (state.done) {
    return (
      <div className="mt-6 space-y-4">
        <div role="status" className={cn(floodNotice, "flex gap-3")}>
          <MailCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-[#3fcfca]" />
          <p>
            {state.done.mailed ? (
              <>
                Check <span className="font-semibold text-[#f4f1ea]">{state.done.email}</span> for a confirmation link. After you confirm, sign in to follow your request.
              </>
            ) : (
              <>Your request is saved, but the confirmation email couldn&apos;t be sent. Ask the Super Admin to check the admin email settings.</>
            )}
          </p>
        </div>
        <Link href="/admin/login" className={cn("tap-target inline-block rounded text-[14px] text-[#f4f1ea]/65 hover:text-[#f4f1ea]", focusRing)}>
          ← Back to sign in
        </Link>
      </div>
    );
  }

  const err = (k: keyof typeof errors) =>
    errors[k] ? (
      <p id={`${k}-error`} className={fieldError}>
        {errors[k]}
      </p>
    ) : null;

  return (
    <>
      <form action={formAction} className="mt-6 space-y-5" noValidate>
        <div>
          <label htmlFor="fullName" className={floodLabel}>
            Full name
          </label>
          <div className="relative">
            <User aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#f4f1ea]/45" />
            <input id="fullName" name="fullName" autoComplete="name" required maxLength={80} defaultValue={picked?.name} key={picked?.id ?? "free"} aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "fullName-error" : undefined} className={cn(field, errors.fullName ? "border-[#ff9b8f]/70" : "border-white/10")} />
          </div>
          {err("fullName")}
        </div>

        <div>
          <label htmlFor="email" className={floodLabel}>
            NSU email
          </label>
          <div className="relative">
            <Mail aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#f4f1ea]/45" />
            <input id="email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required placeholder="name.surname@northsouth.edu" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : "email-hint"} className={cn(field, errors.email ? "border-[#ff9b8f]/70" : "border-white/10")} />
          </div>
          {err("email") ?? (
            <p id="email-hint" className={hint}>
              Only @northsouth.edu addresses. We send a confirmation link there.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className={floodLabel}>
            Password
          </label>
          <div className="relative">
            <Lock aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#f4f1ea]/45" />
            <input id="password" name="password" type={show ? "text" : "password"} autoComplete="new-password" required minLength={12} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : "password-hint"} className={cn(field, "pr-12", errors.password ? "border-[#ff9b8f]/70" : "border-white/10")} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className={cn("absolute inset-y-0 right-1 my-auto flex h-10 w-10 items-center justify-center rounded-lg text-[#f4f1ea]/60 hover:text-[#f4f1ea]", focusRing)}>
              {show ? <EyeOff aria-hidden className="h-[18px] w-[18px]" /> : <Eye aria-hidden className="h-[18px] w-[18px]" />}
            </button>
          </div>
          {err("password") ?? (
            <p id="password-hint" className={hint}>
              At least 12 characters. A few unrelated words work well.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="memberId" className={floodLabel}>
            You on the current panel <span className="font-normal text-[#f4f1ea]/50">(optional)</span>
          </label>
          <select id="memberId" name="memberId" value={memberId} onChange={(e) => setMemberId(e.target.value)} className={cn(plain, "h-12")}>
            <option value="">I&apos;m not listed / skip</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
                {m.designation ? ` · ${m.designation}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="designation" className={floodLabel}>
            Your role in the club <span className="font-normal text-[#f4f1ea]/50">(optional)</span>
          </label>
          <input id="designation" name="designation" maxLength={80} defaultValue={picked?.designation ?? ""} key={`d-${picked?.id ?? "free"}`} placeholder="For example: Event Coordinator" className={cn(plain, "h-12")} />
        </div>

        <fieldset aria-describedby={errors.sections ? "sections-error" : undefined}>
          <legend className={floodLabel}>Sections you need</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <label key={s} className="flex cursor-pointer gap-3 rounded-[10px] border border-white/10 bg-[#0b1a18]/70 px-3 py-2.5 text-[14px] text-[#f4f1ea] has-[:checked]:border-[#3fcfca]/60 has-[:checked]:bg-[#3fcfca]/[0.08] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#3fcfca]">
                <input type="checkbox" name="sections" value={s} className="mt-0.5 h-4 w-4 shrink-0 accent-[#3fcfca] focus:outline-none" />
                <span>
                  <span className="block font-semibold">{SECTION_LABEL[s]}</span>
                  <span className="block text-[12px] leading-snug text-[#f4f1ea]/55">{SECTION_HELP[s]}</span>
                </span>
              </label>
            ))}
          </div>
          {err("sections")}
        </fieldset>

        <div>
          <label htmlFor="reason" className={floodLabel}>
            Why do you need it?
          </label>
          <textarea id="reason" name="reason" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} aria-describedby="reason-count" className={cn(plain, "py-3")} placeholder="What you'll update, and for which events or squads." />
          <div className="mt-1.5 flex justify-between gap-3">
            {err("reason") ?? <span />}
            <span id="reason-count" className="font-mono text-[12px] text-[#f4f1ea]/50" aria-live="polite">
              {reason.length}/300
            </span>
          </div>
        </div>

        <Turnstile resetKey={state} />

        {state.error && (
          <p role="alert" className={floodError}>
            {state.error}
          </p>
        )}

        <Submit />
      </form>
      <div className="mt-6 border-t border-white/10 pt-4 text-[14px]">
        <Link href="/admin/login" className={cn("tap-target rounded text-[#f4f1ea]/65 hover:text-[#f4f1ea]", focusRing)}>
          ← Back to sign in
        </Link>
      </div>
    </>
  );
}

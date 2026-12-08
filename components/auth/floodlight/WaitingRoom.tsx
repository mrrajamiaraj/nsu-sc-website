"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Loader2, MessageCircleQuestion } from "lucide-react";
import { cn } from "@/lib/utils";
import { SECTIONS, SECTION_LABEL, isSection } from "@/lib/admin/permissions";
import { floodButton, floodError, floodLabel, floodNotice, focusRing } from "./Scenery";

export interface WaitingRequest {
  id: string;
  fullName: string;
  email: string;
  designation: string | null;
  photo: string | null;
  sections: string[];
  reason: string;
  status: "pending" | "approved" | "rejected" | "withdrawn";
  decisionNote: string | null;
  decidedAt: string | null;
  infoRequest: string | null;
  createdAt: string;
}

const STATUS: Record<WaitingRequest["status"], { label: string; tone: string; text: string }> = {
  pending: { label: "Waiting", tone: "border-amber-300/40 bg-amber-300/10 text-amber-100", text: "The Super Admin hasn't decided yet. You'll get an email when they do." },
  approved: { label: "Approved", tone: "border-[#3fcfca]/50 bg-[#3fcfca]/10 text-[#bff3f1]", text: "You're in. Sign out and back in to set up your authenticator app." },
  rejected: { label: "Not approved", tone: "border-[#ff9b8f]/40 bg-[#ff9b8f]/10 text-[#ffc2ba]", text: "The Super Admin didn't approve this request." },
  withdrawn: { label: "Withdrawn", tone: "border-white/15 bg-white/5 text-[#f4f1ea]/70", text: "You withdrew this request." },
};

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

function Submit({ children }: { children: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={floodButton}>
      {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

/** The applicant's staff-pass application, its status, and what they can do about it. */
export function WaitingRoom({
  request,
  withdraw,
  askAgain,
  logout,
}: {
  request: WaitingRequest;
  withdraw: (id: string) => Promise<{ error?: string }>;
  askAgain: (prev: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
}) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [again, againAction] = useFormState(askAgain, {});
  const status = STATUS[request.status];
  const closed = request.status === "rejected" || request.status === "withdrawn";

  return (
    <div className="mt-6 space-y-5">
      {/* The pass: a lanyard slot, photo, name, and the sections asked for. */}
      <article aria-label="Your request" className="relative overflow-hidden rounded-[12px] border border-white/10 bg-[#0b1a18]">
        <div aria-hidden className="mx-auto mt-3 h-2 w-14 rounded-full bg-black/60 ring-1 ring-white/10" />
        <div className="flex items-start gap-4 p-5 pt-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[10px] bg-[#3fcfca]/15 ring-1 ring-white/10">
            {request.photo ? (
              <Image src={request.photo} alt="" fill sizes="64px" className="object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-mono text-lg text-[#3fcfca]">{initials(request.fullName)}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f4f1ea]/50">Staff pass · application</p>
            <h2 className="mt-1 truncate text-[20px] font-semibold text-[#f4f1ea]">{request.fullName}</h2>
            <p className="truncate text-[13px] text-[#f4f1ea]/60">{request.designation ?? "Club member"}</p>
            <p className="truncate font-mono text-[12px] text-[#f4f1ea]/50">{request.email}</p>
          </div>
          <span className={cn("shrink-0 rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider", status.tone)}>{status.label}</span>
        </div>
        <dl className="space-y-3 border-t border-dashed border-white/10 px-5 py-4 text-[14px]">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f4f1ea]/45">Sections asked for</dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {request.sections.filter(isSection).map((s) => (
                <span key={s} className="rounded-md border border-[#3fcfca]/30 bg-[#3fcfca]/[0.07] px-2 py-0.5 text-[12px] text-[#bff3f1]">
                  {SECTION_LABEL[s]}
                </span>
              ))}
            </dd>
          </div>
          {request.reason && (
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f4f1ea]/45">Reason</dt>
              <dd className="mt-1 text-[#f4f1ea]/80">{request.reason}</dd>
            </div>
          )}
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f4f1ea]/45">Sent</dt>
            <dd className="mt-1 font-mono text-[12px] text-[#f4f1ea]/70">
              {when(request.createdAt)}
              {request.decidedAt && ` · decided ${when(request.decidedAt)}`}
            </dd>
          </div>
        </dl>
      </article>

      <p role="status" className={floodNotice}>
        {status.text}
        {request.decisionNote && <span className="mt-2 block text-[#f4f1ea]">Note: {request.decisionNote}</span>}
      </p>

      {request.status === "pending" && request.infoRequest && (
        <div className={cn(floodNotice, "flex gap-3 border-amber-300/30 bg-amber-300/[0.07]")}>
          <MessageCircleQuestion aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" />
          <p>
            <span className="block font-semibold text-[#f4f1ea]">The Super Admin asked:</span>
            {request.infoRequest}
            <span className="mt-1 block text-[13px] text-[#f4f1ea]/60">Reply to their email to answer.</span>
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className={floodError}>
          {error}
        </p>
      )}

      {request.status === "pending" &&
        (confirming ? (
          <div className="rounded-[10px] border border-white/10 p-4">
            <p className="text-[14px] text-[#f4f1ea]/85">Withdraw this request? You can ask again later.</p>
            <div className="mt-3 flex gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const r = await withdraw(request.id);
                    if (r.error) setError(r.error);
                    setConfirming(false);
                  })
                }
                className={cn("min-h-[44px] flex-1 rounded-[10px] bg-[#ff9b8f]/15 px-4 text-[15px] font-semibold text-[#ffc2ba] ring-1 ring-[#ff9b8f]/40 hover:bg-[#ff9b8f]/25 disabled:opacity-60", focusRing)}
              >
                {pending ? "Withdrawing…" : "Withdraw"}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className={cn("min-h-[44px] flex-1 rounded-[10px] border border-white/15 px-4 text-[15px] text-[#f4f1ea]/80 hover:bg-white/5", focusRing)}>
                Keep it
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className={cn("min-h-[44px] w-full rounded-[10px] border border-white/15 px-4 text-[15px] text-[#f4f1ea]/80 hover:bg-white/5", focusRing)}>
            Withdraw request
          </button>
        ))}

      {closed && (
        <form action={againAction} className="space-y-3 rounded-[10px] border border-white/10 p-4">
          <p className={floodLabel}>Ask again</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <label key={s} className="flex items-center gap-2 text-[14px] text-[#f4f1ea]/85">
                <input type="checkbox" name="sections" value={s} defaultChecked={request.sections.includes(s)} className="h-4 w-4 accent-[#3fcfca]" />
                {SECTION_LABEL[s]}
              </label>
            ))}
          </div>
          <label htmlFor="again-reason" className="sr-only">
            Reason
          </label>
          <textarea id="again-reason" name="reason" rows={2} maxLength={300} defaultValue={request.reason} className="block w-full rounded-[10px] border border-white/10 bg-[#0b1a18] px-4 py-3 text-[16px] text-[#f4f1ea] focus:border-[#3fcfca] focus:outline-none" />
          {again.error && (
            <p role="alert" className={floodError}>
              {again.error}
            </p>
          )}
          <Submit>Send a new request</Submit>
        </form>
      )}

      <form action={logout} className="border-t border-white/10 pt-4">
        <button type="submit" className={cn("tap-target rounded text-[14px] text-[#f4f1ea]/65 hover:text-[#f4f1ea]", focusRing)}>
          Log out
        </button>
      </form>
    </div>
  );
}

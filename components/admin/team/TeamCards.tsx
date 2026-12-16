"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Crown, MailQuestion, MoreHorizontal, Pause, Play, RotateCw, ShieldCheck, ShieldOff, Trash2, X } from "lucide-react";
import { Modal } from "@/components/admin/Modal";
import { MetaLine, StatusChip, ago, buttonClass } from "@/components/admin/ui/Backstage";
import { FIELD } from "@/components/admin/ui/field";
import { useStepUp } from "./StepUp";
import { SECTION_LABEL, isSection, type Section } from "@/lib/admin/permissions";
import { askForInfo, makeSuperAdmin, rejectRequest, removeAdmin, resendInvite, revokeInvite, setAdminActive, type TeamResult } from "@/app/admin/dashboard/team/actions";
import { cn } from "@/lib/utils";

const dhaka = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" });
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

/** Runs a card action; asks for the authenticator code when needed; reports the answer. */
function useCardAction() {
  const router = useRouter();
  const { ask, dialog } = useStepUp();
  const [pending, start] = useTransition();
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const run = (fn: () => Promise<TeamResult>, after?: () => void) => {
    const go = () =>
      start(async () => {
        const r = await fn();
        if (r.stepUp) return ask(go);
        if (r.error) setNote({ ok: false, text: r.error });
        else {
          setNote(r.message ? { ok: true, text: r.message } : null);
          after?.();
          router.refresh();
        }
      });
    go();
  };
  const message = note && (
    <p role={note.ok ? "status" : "alert"} className={cn("text-[13px]", note.ok ? "text-accent" : "text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]")}>
      {note.text}
    </p>
  );
  return { run, pending, message, dialog };
}

function Photo({ src, name, size = 56 }: { src: string | null; name: string; size?: number }) {
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-[10px] bg-accent/10 ring-1 ring-hi/10" style={{ width: size, height: size }}>
      {src ? <Image src={src} alt="" fill sizes={`${size}px`} className="object-cover" /> : <span className="flex h-full w-full items-center justify-center font-mono text-base text-accent">{initials(name)}</span>}
    </span>
  );
}

function SectionChips({ sections, all }: { sections: Section[]; all?: boolean }) {
  if (all) return <span className="rounded-[6px] border border-accent/40 bg-accent/[0.07] px-2 py-0.5 text-[12px] font-semibold text-accent">Everything</span>;
  if (!sections.length) return <span className="text-[12px] text-ink/50">No sections</span>;
  return (
    <>
      {sections.map((s) => (
        <span key={s} className="rounded-[6px] border border-hi/10 bg-hi/[0.03] px-2 py-0.5 text-[12px] text-ink/80">
          {SECTION_LABEL[s]}
        </span>
      ))}
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Requests: staff-pass applications
// ---------------------------------------------------------------------------------------------

export interface RequestCardData {
  id: string;
  fullName: string;
  email: string;
  designation: string | null;
  member: { name: string; photo: string | null; designation: string | null } | null;
  sections: string[];
  reason: string;
  createdAt: string;
  infoRequest: string | null;
}

export function RequestCard({ r }: { r: RequestCardData }) {
  const { run, pending, message, dialog } = useCardAction();
  const [mode, setMode] = useState<null | "reject" | "info">(null);
  const [text, setText] = useState("");
  const sections = r.sections.filter(isSection);

  return (
    <article className="relative overflow-hidden rounded-[14px] border border-hi/[0.08] bg-surface shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]">
      <div aria-hidden className="mx-auto mt-3 h-2 w-14 rounded-full bg-page ring-1 ring-hi/10" />
      <div className="flex items-start gap-4 p-5 pt-4">
        <Photo src={r.member?.photo ?? null} name={r.fullName} />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/50">Staff pass · application</p>
          <h3 className="mt-1 truncate text-[18px] font-semibold text-hi">{r.fullName}</h3>
          <p className="truncate font-mono text-[12px] text-ink/60">{r.email}</p>
          <p className="mt-0.5 text-[13px] text-ink/70">
            {r.member ? (
              <>
                <ShieldCheck aria-hidden className="mr-1 inline h-3.5 w-3.5 text-accent" />
                On the panel{r.member.designation ? ` · ${r.member.designation}` : ""}
              </>
            ) : (
              (r.designation ?? "Role not given")
            )}
          </p>
        </div>
        <StatusChip status="warning">Waiting</StatusChip>
      </div>
      <div className="space-y-3 border-t border-dashed border-hi/10 px-5 py-4">
        {sections.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <SectionChips sections={sections} />
          </div>
        )}
        {r.reason && <p className="text-[14px] leading-relaxed text-ink/80">&ldquo;{r.reason}&rdquo;</p>}
        {r.infoRequest && (
          <p className="text-[13px] text-ink/65">
            <MailQuestion aria-hidden className="mr-1 inline h-3.5 w-3.5" />
            You asked: {r.infoRequest}
          </p>
        )}
        <MetaLine items={[`Sent ${ago(r.createdAt)}`, dhaka(r.createdAt)]} />
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-hi/[0.07] px-5 py-3">
        <Link href={`/admin/dashboard/team/access?request=${r.id}`} className={buttonClass("primary", "sm")}>
          <Check aria-hidden className="h-4 w-4" />
          Approve
        </Link>
        <button type="button" onClick={() => setMode("reject")} className={buttonClass("danger", "sm")}>
          <X aria-hidden className="h-4 w-4" />
          Reject
        </button>
        <button type="button" onClick={() => setMode("info")} className={buttonClass("ghost", "sm")}>
          <MailQuestion aria-hidden className="h-4 w-4" />
          Ask for info
        </button>
        <div className="w-full">{message}</div>
      </div>

      <Modal open={mode !== null} onClose={() => setMode(null)} title={mode === "reject" ? "Reject request?" : "Ask for more information"}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => (mode === "reject" ? rejectRequest(r.id, text) : askForInfo(r.id, text)), () => {
              setMode(null);
              setText("");
            });
          }}
          className="space-y-4"
        >
          <label htmlFor={`note-${r.id}`} className="block text-[14px] text-ink/75">
            {mode === "reject" ? (
              <>
                Reject <span className="font-semibold text-hi">{r.fullName}</span>? A note is optional; it goes in the email to them.
              </>
            ) : (
              <>What do you want to know? It&apos;s emailed to them and shown on their waiting-room screen.</>
            )}
          </label>
          <textarea id={`note-${r.id}`} value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={500} required={mode === "info"} className={cn(FIELD, "py-3")} />
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setMode(null)} className={buttonClass("secondary")}>
              Cancel
            </button>
            <button type="submit" disabled={pending} className={buttonClass(mode === "reject" ? "danger" : "primary")}>
              {pending ? "Sending…" : mode === "reject" ? "Reject" : "Send question"}
            </button>
          </div>
        </form>
      </Modal>
      {dialog}
    </article>
  );
}

// ---------------------------------------------------------------------------------------------
// Admins: staff passes
// ---------------------------------------------------------------------------------------------

export interface StaffPassData {
  userId: string;
  name: string;
  email: string;
  photo: string | null;
  presetLabel: string;
  superAdmin: boolean;
  sections: Section[];
  scope: string | null;
  lastSignIn: string | null;
  mfa: boolean | null;
  expiresAt: string | null;
  deactivated: boolean;
  expired: boolean;
  isMe: boolean;
}

export function StaffPass({ a, superCount }: { a: StaffPassData; superCount: number }) {
  const { run, pending, message, dialog } = useCardAction();
  const [confirm, setConfirm] = useState<null | "super" | "remove" | "deactivate">(null);
  const [menu, setMenu] = useState(false);
  const lastSuper = a.superAdmin && superCount <= 1;
  const state = a.deactivated ? { s: "archived" as const, t: "Paused" } : a.expired ? { s: "error" as const, t: "Expired" } : { s: "live" as const, t: "Active" };

  const confirmText = {
    super: { title: "Make Super Admin?", body: `${a.name} will be able to do everything, including changing your access.`, button: "Make Super Admin", go: () => makeSuperAdmin(a.userId) },
    remove: { title: "Remove from the team?", body: `${a.name} loses admin access. Their account stays, so they could request access again.`, button: "Remove", go: () => removeAdmin(a.userId) },
    deactivate: { title: "Deactivate?", body: `${a.name} can't open the admin until you reactivate them. Their access settings are kept.`, button: "Deactivate", go: () => setAdminActive(a.userId, false) },
  };

  return (
    <article className={cn("relative flex flex-col overflow-hidden rounded-[14px] border border-hi/[0.08] bg-surface shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]", (a.deactivated || a.expired) && "opacity-70")}>
      <div className={cn("h-1.5", a.superAdmin ? "bg-[#3fcfca]" : "bg-hi/10")} aria-hidden />
      <div aria-hidden className="mx-auto mt-2.5 h-2 w-14 rounded-full bg-page ring-1 ring-hi/10" />
      <div className="flex items-start gap-4 p-5 pt-4">
        <Photo src={a.photo} name={a.name} size={64} />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/50">Staff pass</p>
          <h3 className="mt-1 truncate text-[18px] font-semibold text-hi">
            {a.name} {a.isMe && <span className="font-mono text-[10px] uppercase text-accent">you</span>}
          </h3>
          <p className="truncate font-mono text-[12px] text-ink/60">{a.email}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-hi">
            {a.superAdmin && <Crown aria-hidden className="h-3.5 w-3.5 text-accent" />}
            {a.presetLabel}
          </p>
        </div>
        <StatusChip status={state.s}>{state.t}</StatusChip>
      </div>
      <div className="flex-1 space-y-3 border-t border-dashed border-hi/10 px-5 py-4">
        <div className="flex flex-wrap gap-1.5">
          <SectionChips sections={a.sections} all={a.superAdmin} />
        </div>
        {a.scope && <p className="text-[13px] text-ink/65">{a.scope}</p>}
        <MetaLine
          items={[
            a.lastSignIn ? `Last in ${ago(a.lastSignIn)}` : "Never signed in",
            a.mfa === null ? null : a.mfa ? "MFA on" : "MFA not set up",
            a.expiresAt ? `${a.expired ? "Ended" : "Until"} ${dhaka(a.expiresAt)}` : a.superAdmin ? null : "No end date",
          ]}
        />
      </div>
      {!a.isMe && (
        <div className="flex flex-wrap items-center gap-2 border-t border-hi/[0.07] px-5 py-3">
          {!a.superAdmin && (
            <Link href={`/admin/dashboard/team/access?admin=${a.userId}`} className={buttonClass("secondary", "sm")}>
              Edit access
            </Link>
          )}
          {a.deactivated ? (
            <button type="button" disabled={pending} onClick={() => run(() => setAdminActive(a.userId, true))} className={buttonClass("secondary", "sm")}>
              <Play aria-hidden className="h-4 w-4" />
              Reactivate
            </button>
          ) : (
            <button type="button" disabled={pending || lastSuper} title={lastSuper ? "The last Super Admin can't be deactivated" : undefined} onClick={() => setConfirm("deactivate")} className={buttonClass("ghost", "sm")}>
              <Pause aria-hidden className="h-4 w-4" />
              Deactivate
            </button>
          )}
          <div className="relative ml-auto">
            <button type="button" aria-label={`More for ${a.name}`} aria-expanded={menu} onClick={() => setMenu((v) => !v)} className={buttonClass("ghost", "sm")}>
              <MoreHorizontal aria-hidden className="h-4 w-4" />
            </button>
            {menu && (
              <div className="absolute bottom-full right-0 z-10 mb-1 w-52 rounded-[10px] border border-hi/10 bg-surface p-1 shadow-lg" onMouseLeave={() => setMenu(false)}>
                {!a.superAdmin && (
                  <button type="button" onClick={() => {
                      setMenu(false);
                      setConfirm("super");
                    }} className="flex w-full items-center gap-2 rounded-[8px] px-3 py-2 text-left text-[14px] text-ink/85 hover:bg-hi/5">
                    <Crown aria-hidden className="h-4 w-4 text-accent" />
                    Make Super Admin
                  </button>
                )}
                <button
                  type="button"
                  disabled={lastSuper}
                  onClick={() => {
                    setMenu(false);
                    setConfirm("remove");
                  }}
                  className="flex w-full items-center gap-2 rounded-[8px] px-3 py-2 text-left text-[14px] text-[#F87171] hover:bg-[#F87171]/10 disabled:opacity-40 [[data-theme=light]_&]:text-[#B91C1C]"
                >
                  <Trash2 aria-hidden className="h-4 w-4" />
                  Remove from team
                </button>
              </div>
            )}
          </div>
          <div className="w-full">{message}</div>
        </div>
      )}

      {confirm && (
        <Modal open onClose={() => setConfirm(null)} title={confirmText[confirm].title}>
          <p className="text-[14px] leading-relaxed text-ink/75">{confirmText[confirm].body}</p>
          <p className="mt-2 flex items-center gap-1.5 text-[13px] text-ink/55">
            <ShieldOff aria-hidden className="h-3.5 w-3.5" />
            You may be asked for your authenticator code.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setConfirm(null)} className={buttonClass("secondary")}>
              Cancel
            </button>
            <button type="button" disabled={pending} onClick={() => run(confirmText[confirm].go, () => setConfirm(null))} className={buttonClass(confirm === "super" ? "primary" : "danger")}>
              {pending ? "Working…" : confirmText[confirm].button}
            </button>
          </div>
        </Modal>
      )}
      {dialog}
    </article>
  );
}

// ---------------------------------------------------------------------------------------------
// Invites
// ---------------------------------------------------------------------------------------------

export interface InviteData {
  id: string;
  email: string;
  name: string | null;
  presetLabel: string;
  sections: Section[];
  superAdmin: boolean;
  createdAt: string;
  expiresAt: string;
  expired: boolean;
}

export function InviteRow({ i }: { i: InviteData }) {
  const { run, pending, message, dialog } = useCardAction();
  return (
    <li className="flex flex-wrap items-start gap-4 px-5 py-4">
      <div className="min-w-[220px] flex-1">
        <p className="truncate font-semibold text-hi">{i.name ?? i.email}</p>
        {i.name && <p className="truncate font-mono text-[12px] text-ink/60">{i.email}</p>}
        <p className="mt-1 text-[13px] font-semibold text-ink/80">{i.presetLabel}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <SectionChips sections={i.sections} all={i.superAdmin} />
        </div>
        <MetaLine className="mt-2" items={[`Sent ${ago(i.createdAt)}`, i.expired ? "Link expired" : `Open until ${dhaka(i.expiresAt)}`]} />
      </div>
      <div className="flex items-center gap-2">
        {i.expired ? <StatusChip status="error">Expired</StatusChip> : <StatusChip status="scheduled">Open</StatusChip>}
        <button type="button" disabled={pending} onClick={() => run(() => resendInvite(i.id))} className={buttonClass("secondary", "sm")}>
          <RotateCw aria-hidden className="h-4 w-4" />
          Resend
        </button>
        <button type="button" disabled={pending} onClick={() => run(() => revokeInvite(i.id))} className={buttonClass("danger", "sm")}>
          Revoke
        </button>
      </div>
      <div className="w-full">{message}</div>
      {dialog}
    </li>
  );
}

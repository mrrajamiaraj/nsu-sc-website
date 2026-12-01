"use client";

import { useState, useTransition } from "react";
import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ROLE_LABEL, ROLES, type AdminRole } from "@/lib/admin/roles";
import { inviteAdmin, setAdminActive, updateAdminRole, type AdminFormState } from "./actions";
import { cn } from "@/lib/utils";

type Squad = { id: string; name: string };
const field = "min-h-[40px] rounded-lg border border-hi/15 bg-hi/5 px-3 text-sm text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

function RoleFields({ squads, role: initialRole = "editor", squadIds = [] }: { squads: Squad[]; role?: AdminRole; squadIds?: string[] }) {
  const [role, setRole] = useState<AdminRole>(initialRole);
  return (
    <>
      <label className="flex flex-col gap-1 text-xs text-ink/60">
        Role
        <select name="role" value={role} onChange={(e) => setRole(e.target.value as AdminRole)} className={field}>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABEL[r]}
            </option>
          ))}
        </select>
      </label>
      {role === "squad_manager" && (
        <fieldset className="w-full">
          <legend className="text-xs text-ink/60">Squads they manage</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {squads.map((s) => (
              <label key={s.id} className="inline-flex items-center gap-1.5 rounded-lg border border-hi/10 px-2 py-1 text-sm text-ink/85">
                <input type="checkbox" name="squadIds" value={s.id} defaultChecked={squadIds.includes(s.id)} className="accent-blue-500" />
                {s.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </>
  );
}

function Note({ state }: { state?: AdminFormState }) {
  if (state?.error) return <p role="alert" className="text-sm text-[#ffb3a9]">{state.error}</p>;
  if (state?.message) return <p role="status" className="text-sm text-accent">{state.message}</p>;
  return null;
}

export function InviteForm({ squads }: { squads: Squad[] }) {
  const [state, action] = useFormState(inviteAdmin, {});
  return (
    <form action={action} className="mt-4 flex flex-wrap items-end gap-3">
      <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-xs text-ink/60">
        Email
        <input name="email" type="email" required autoComplete="off" className={field} />
      </label>
      <RoleFields squads={squads} />
      <SubmitButton pendingLabel="Sending…">Send invitation</SubmitButton>
      <div className="w-full">
        <Note state={state} />
      </div>
    </form>
  );
}

export function AdminRow(props: {
  userId: string;
  email: string;
  role: AdminRole;
  squadIds: string[];
  active: boolean;
  mfa: boolean | null;
  lastSignIn: string | null;
  isMe: boolean;
  squads: Squad[];
}) {
  const [state, action] = useFormState(updateAdminRole.bind(null, props.userId), {});
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const toggle = () =>
    start(async () => {
      try {
        await setAdminActive(props.userId, !props.active);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't change that.");
      }
    });

  return (
    <li className={cn("flex flex-wrap items-end gap-3 px-4 py-4", !props.active && "opacity-60")}>
      <div className="min-w-[200px] flex-1">
        <p className="truncate font-semibold text-hi">
          {props.email} {props.isMe && <span className="font-mono text-[10px] uppercase text-accent">you</span>}
        </p>
        <p className="font-mono text-[11px] text-ink/55">
          {props.active ? "Active" : "Deactivated"} · MFA {props.mfa === null ? "?" : props.mfa ? "on" : "not set up"} · last sign-in{" "}
          {props.lastSignIn ? new Date(props.lastSignIn).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" }) : "never"}
        </p>
      </div>
      {props.isMe ? (
        <p className="text-sm text-ink/70">{ROLE_LABEL[props.role]}</p>
      ) : (
        <>
          <form action={action} className="flex flex-wrap items-end gap-2">
            <RoleFields squads={props.squads} role={props.role} squadIds={props.squadIds} />
            <SubmitButton pendingLabel="Saving…">Save</SubmitButton>
          </form>
          <button type="button" onClick={toggle} disabled={pending} className="min-h-[40px] rounded-lg border border-hi/15 px-3 text-sm text-ink/80 hover:bg-hi/5 disabled:opacity-60">
            {props.active ? "Deactivate" : "Reactivate"}
          </button>
        </>
      )}
      <div className="w-full">
        <Note state={state} />
        {error && <p role="alert" className="text-sm text-[#ffb3a9]">{error}</p>}
      </div>
    </li>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useFormState } from "react-dom";
import { Crown } from "lucide-react";
import { Card, StatusChip } from "@/components/admin/ui/Backstage";
import { SaveBar } from "@/components/admin/ui/Editor";
import { FIELD } from "@/components/admin/ui/field";
import { useStepUp } from "./StepUp";
import {
  ACTIONS,
  ACTION_LABEL,
  APPLIES,
  PRESETS,
  PRESET_KEYS,
  SECTIONS,
  SECTION_HELP,
  SECTION_LABEL,
  actionHelp,
  normalise,
  presetOf,
  summarise,
  type Action,
  type Permissions,
  type PresetKey,
  type Section,
} from "@/lib/admin/permissions";
import type { TeamResult } from "@/app/admin/dashboard/team/actions";
import { cn } from "@/lib/utils";

export interface MatrixInitial {
  role: "super_admin" | "admin";
  permissions: Permissions;
  squadIds: string[];
  seriesIds: string[];
  /** YYYY-MM-DD or "" for no expiry. */
  expiresOn: string;
}

type Option = { id: string; name: string };

const key = (s: Section, a: Action) => `${s}:${a}`;
const toSet = (p: Permissions) => new Set(SECTIONS.flatMap((s) => (p[s] ?? []).map((a) => key(s, a))));
const fromSet = (set: Set<string>): Permissions => {
  const raw: Record<string, string[]> = {};
  for (const k of Array.from(set)) {
    const [s, a] = k.split(":");
    (raw[s] ??= []).push(a);
  }
  return normalise(raw);
};

/**
 * The access matrix (approve a request, edit an admin, invite): a preset on top, then sections
 * as rows and View / Edit / Publish / Delete as columns. Ticking Edit, Publish or Delete ticks
 * View; unticking View clears the row. Squad and series pickers appear when Teams or Events is
 * ticked. The summary on the right says in words what the person will be able to do.
 */
export function AccessMatrix({
  action,
  initial,
  squads,
  series,
  termEnd,
  requested = [],
  subject,
  extra,
  submitLabel,
  cancelHref,
  lockedSuper = false,
}: {
  action: (prev: TeamResult | undefined, formData: FormData) => Promise<TeamResult>;
  initial: MatrixInitial;
  squads: Option[];
  series: Option[];
  /** The live panel's term end, offered as the expiry. */
  termEnd: string | null;
  /** Sections the applicant asked for (marked in the grid). */
  requested?: string[];
  /** Who this is for (card on top). */
  subject: ReactNode;
  /** Extra fields (invite email, approval note). */
  extra?: ReactNode;
  submitLabel: string;
  cancelHref: string;
  /** Editing a Super Admin: the preset can't be changed here (use the admin's card). */
  lockedSuper?: boolean;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [state, formAction] = useFormState(action, {});
  const { ask, dialog } = useStepUp();
  const [superAdmin, setSuperAdmin] = useState(initial.role === "super_admin");
  const [ticked, setTicked] = useState(() => toSet(initial.permissions));
  const [squadIds, setSquadIds] = useState(initial.squadIds);
  const [seriesIds, setSeriesIds] = useState(initial.seriesIds);
  const [expiresOn, setExpiresOn] = useState(initial.expiresOn);

  useEffect(() => {
    if (state.stepUp) ask(() => form.current?.requestSubmit());
    if (state.done) router.push(state.done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const permissions = useMemo(() => fromSet(ticked), [ticked]);
  const preset: PresetKey | null = presetOf({ superAdmin, permissions });
  const names = useMemo(() => Object.fromEntries([...squads, ...series].map((o) => [o.id, o.name])), [squads, series]);
  const summary = summarise({ superAdmin, permissions, squadIds: permissions.teams ? squadIds : [], seriesIds: permissions.events ? seriesIds : [] }, names);

  const choosePreset = (k: PresetKey) => {
    setSuperAdmin(PRESETS[k].superAdmin);
    setTicked(toSet(PRESETS[k].permissions));
    if (k !== "squad_manager") setSquadIds([]);
  };

  const toggle = (s: Section, a: Action, on: boolean) =>
    setTicked((prev) => {
      const next = new Set(prev);
      if (on) {
        next.add(key(s, a));
        next.add(key(s, "view"));
      } else if (a === "view") {
        for (const x of ACTIONS) next.delete(key(s, x));
      } else next.delete(key(s, a));
      return next;
    });

  const rowAll = (s: Section) => APPLIES[s].every((a) => ticked.has(key(s, a)));

  return (
    <form ref={form} action={formAction} className="space-y-6">
      <input type="hidden" name="role" value={superAdmin ? "super_admin" : "admin"} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="order-2 min-w-0 space-y-6 lg:order-1">
          {subject}
          {extra}

          <Card number="01" label="Preset" title="Start from a preset">
            <div role="radiogroup" aria-label="Preset" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {PRESET_KEYS.map((k) => {
                const on = preset === k;
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={lockedSuper && k !== "super_admin"}
                    onClick={() => choosePreset(k)}
                    className={cn(
                      "rounded-[10px] border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40",
                      on ? "border-accent/70 bg-accent/[0.08]" : "border-hi/10 hover:border-hi/25 hover:bg-hi/[0.03]",
                    )}
                  >
                    <span className="flex items-center gap-1.5 text-[14px] font-semibold text-hi">
                      {k === "super_admin" && <Crown aria-hidden className="h-3.5 w-3.5 text-accent" />}
                      {PRESETS[k].label}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-ink/60">{PRESETS[k].help}</span>
                  </button>
                );
              })}
            </div>
            {!preset && !superAdmin && <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink/50">Custom access</p>}
            {lockedSuper && <p className="mt-3 text-[13px] text-ink/60">To change a Super Admin&apos;s access, first make someone else Super Admin, then come back.</p>}
          </Card>

          {!superAdmin && (
            <Card number="02" label="Sections" title="What they can do">
              <div className="-mx-2 overflow-x-auto px-2">
                <table className="w-full min-w-[520px] border-separate border-spacing-0 text-[14px]">
                  <caption className="sr-only">Access per section. Ticking Edit, Publish or Delete also ticks View.</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="pb-2 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">
                        Section
                      </th>
                      {ACTIONS.map((a) => (
                        <th key={a} scope="col" className="w-[76px] pb-2 text-center font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">
                          {ACTION_LABEL[a]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SECTIONS.map((s) => (
                      <tr key={s} className={cn("group", ticked.has(key(s, "view")) && "[&>*]:bg-accent/[0.04]")}>
                        <th scope="row" className="border-t border-hi/[0.07] py-2 pr-3 text-left font-normal">
                          <span className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const on = !rowAll(s);
                                setTicked((prev) => {
                                  const next = new Set(prev);
                                  for (const a of APPLIES[s]) {
                                    if (on) next.add(key(s, a));
                                    else next.delete(key(s, a));
                                  }
                                  return next;
                                });
                              }}
                              className="rounded text-left font-semibold text-hi hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                              aria-label={`${rowAll(s) ? "Clear" : "Tick everything for"} ${SECTION_LABEL[s]}`}
                            >
                              {SECTION_LABEL[s]}
                            </button>
                            {requested.includes(s) && <StatusChip status="scheduled">Asked</StatusChip>}
                          </span>
                          <span className="block text-[12px] text-ink/50">{SECTION_HELP[s]}</span>
                        </th>
                        {ACTIONS.map((a) => {
                          const applies = APPLIES[s].includes(a);
                          return (
                            <td key={a} className="border-t border-hi/[0.07] py-2 text-center">
                              {applies ? (
                                <label className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[8px] hover:bg-hi/[0.05]" title={actionHelp(s, a)}>
                                  <input
                                    type="checkbox"
                                    name="perm"
                                    value={key(s, a)}
                                    checked={ticked.has(key(s, a))}
                                    onChange={(e) => toggle(s, a, e.target.checked)}
                                    aria-label={`${SECTION_LABEL[s]}: ${ACTION_LABEL[a]}. ${actionHelp(s, a)}`}
                                    className="h-[18px] w-[18px] accent-[#3fcfca]"
                                  />
                                </label>
                              ) : (
                                <span className="text-ink/25" title={a === "publish" ? "Nothing here waits as a draft: saving publishes" : "Doesn't apply here"}>
                                  <span aria-hidden>–</span>
                                  <span className="sr-only">Not used for {SECTION_LABEL[s]}</span>
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {!superAdmin && (permissions.teams || permissions.events) && (
            <Card number="03" label="Scope" title="Only some squads or series?">
              <div className="space-y-5">
                {permissions.teams && (
                  <Picker legend="Squads" none="Every squad" options={squads} chosen={squadIds} onChange={setSquadIds} name="squadIds" help="Leave all unticked for every squad. A squad manager usually gets one or two." />
                )}
                {permissions.events && (
                  <Picker legend="Event series" none="Every series" options={series} chosen={seriesIds} onChange={setSeriesIds} name="seriesIds" help="Leave all unticked for every series. Limited organisers can't add new series or seasons outside theirs." />
                )}
              </div>
            </Card>
          )}

          {!superAdmin && (
            <Card number={permissions.teams || permissions.events ? "04" : "03"} label="Expiry" title="When their access ends">
              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-ink/75">
                  Ends on
                  <input type="date" name="expiresOn" value={expiresOn} onChange={(e) => setExpiresOn(e.target.value)} className={cn(FIELD, "h-11 w-[200px]")} />
                </label>
                {termEnd && expiresOn !== termEnd && (
                  <button type="button" onClick={() => setExpiresOn(termEnd)} className="h-11 rounded-[10px] px-3 text-[13px] font-semibold text-accent hover:bg-accent/10">
                    End of this panel term ({termEnd})
                  </button>
                )}
                {expiresOn && (
                  <button type="button" onClick={() => setExpiresOn("")} className="h-11 rounded-[10px] px-3 text-[13px] text-ink/65 hover:bg-hi/5">
                    No end date
                  </button>
                )}
              </div>
              <p className="mt-2 text-[13px] text-ink/55">Access stops at the end of that day (Dhaka time). The panel rollover lists admins whose access should end.</p>
            </Card>
          )}
        </div>

        <aside className="order-1 min-w-0 lg:sticky lg:top-2 lg:order-2">
          <Card label="Access summary" className="!p-4 sm:!p-5">
            <p className="font-display text-lg font-bold uppercase tracking-wide text-hi">{superAdmin ? "Super Admin" : preset ? PRESETS[preset].label : "Custom access"}</p>
            <p aria-live="polite" className="mt-2 text-[14px] leading-relaxed text-ink/80">
              {summary}
            </p>
            {!superAdmin && expiresOn && <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink/50">Until {expiresOn}</p>}
          </Card>
        </aside>
      </div>

      <SaveBar status={superAdmin ? "warning" : "draft"} statusLabel={superAdmin ? "Super Admin" : "Access"} cancelHref={cancelHref} submitLabel={submitLabel} error={state.stepUp ? undefined : state.error} />
      {dialog}
    </form>
  );
}

function Picker({ legend, none, options, chosen, onChange, name, help }: { legend: string; none: string; options: Option[]; chosen: string[]; onChange: (v: string[]) => void; name: string; help: string }) {
  return (
    <fieldset>
      <legend className="text-[13px] font-semibold text-ink/75">
        {legend} <span className="font-normal text-ink/50">· {chosen.length ? `${chosen.length} chosen` : none}</span>
      </legend>
      {options.length ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {options.map((o) => (
            <label key={o.id} className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[10px] border border-hi/10 px-3 text-[14px] text-ink/85 has-[:checked]:border-accent/60 has-[:checked]:bg-accent/[0.07] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent">
              <input
                type="checkbox"
                name={name}
                value={o.id}
                checked={chosen.includes(o.id)}
                onChange={(e) => onChange(e.target.checked ? [...chosen, o.id] : chosen.filter((x) => x !== o.id))}
                className="h-4 w-4 accent-[#3fcfca]"
              />
              {o.name}
            </label>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-[13px] text-ink/55">None yet.</p>
      )}
      <p className="mt-2 text-[12px] text-ink/50">{help}</p>
    </fieldset>
  );
}

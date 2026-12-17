"use client";

import { clearForm } from "@/components/admin/KeepFormValues";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFormState } from "react-dom";
import { Check, Search, UserRound } from "lucide-react";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Select } from "@/components/admin/Select";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { OFFICIAL_ROLES, type OfficialRole } from "@/lib/types";
import { EmptyState } from "@/components/admin/ui/Backstage";
import { FIELD } from "@/components/admin/ui/field";
import { cn } from "@/lib/utils";

export type EditorOfficial = { id: string; memberId: string | null; name: string; photo: string | null; role: OfficialRole; member: boolean; detail: string | null };
export type PickableMember = { id: string; name: string; photo: string | null; designation: string | null };

type Result = { error?: string; success?: boolean };

function Thumb({ photo, name, size = 40 }: { photo: string | null; name: string; size?: number }) {
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-full bg-surface-2" style={{ width: size, height: size }}>
      {photo ? (
        <Image src={photo} alt="" fill sizes={`${size * 3}px`} className="object-cover" style={{ objectPosition: "50% 20%" }} />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-ink/60">
          <UserRound className="h-4 w-4" />
        </span>
      )}
      <span className="sr-only">{name}</span>
    </span>
  );
}

/**
 * The squad's officials: drag to reorder (the order within a role is the order on the team
 * page), change a role, remove. Add one by picking a current member (their name and photo
 * stay linked to Admin > Members), or, for someone outside the club, a name and photo.
 */
export function OfficialsEditor({
  officials,
  members,
  onAdd,
  onRole,
  onReorder,
  onRemove,
}: {
  officials: EditorOfficial[];
  members: PickableMember[];
  onAdd: (prev: Result | undefined, formData: FormData) => Promise<Result>;
  onRole: (id: string, formData: FormData) => Promise<void>;
  onReorder: (ids: string[]) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}) {
  const [state, formAction] = useFormState(onAdd, {});
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<PickableMember | null>(null);
  const [outsider, setOutsider] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const taken = useMemo(() => new Set(officials.flatMap((o) => (o.memberId ? [o.memberId] : []))), [officials]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => !q || m.name.toLowerCase().includes(q) || (m.designation ?? "").toLowerCase().includes(q)).slice(0, 8);
  }, [members, query]);

  useEffect(() => {
    if (!state.success) return;
    clearForm(form.current);
    setPicked(null);
    setQuery("");
    setOutsider(false);
  }, [state]);

  return (
    <div className="space-y-5">
      {officials.length ? (
        <SortableList
          items={officials}
          onReorder={onReorder}
          renderItem={(o) => (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Thumb photo={o.photo} name={o.name} />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-hi">{o.name}</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink/50">{o.member ? (o.detail ?? "Club member") : "Not a club member"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <form action={onRole.bind(null, o.id)}>
                  <label className="sr-only" htmlFor={`role-${o.id}`}>
                    Role of {o.name}
                  </label>
                  <select
                    id={`role-${o.id}`}
                    name="role"
                    defaultValue={o.role}
                    onChange={(e) => e.currentTarget.form?.requestSubmit()}
                    className={cn(FIELD, "h-9 w-auto pr-8 text-[13px]")}
                  >
                    {OFFICIAL_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </form>
                <ConfirmDeleteButton action={onRemove.bind(null, o.id)} itemLabel={o.name} />
              </div>
            </div>
          )}
        />
      ) : (
        <EmptyState icon={UserRound} sentence="No officials yet. Add the team manager, coach and in-charges below." />
      )}

      <form ref={form} action={formAction} className="space-y-4 rounded-[14px] border border-dashed border-hi/20 p-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">Add an official</p>

        {!outsider ? (
          <FormField label="Member" htmlFor="official-search" hint="Their name and photo come from Admin > Members, so a new photo there shows here too.">
            <input type="hidden" name="memberId" value={picked?.id ?? ""} />
            {picked ? (
              <div className="flex items-center justify-between gap-3 rounded-[10px] border border-accent/40 bg-deep px-3 py-2">
                <span className="flex items-center gap-3">
                  <Thumb photo={picked.photo} name={picked.name} />
                  <span>
                    <span className="block text-sm font-semibold text-hi">{picked.name}</span>
                    {picked.designation && <span className="block text-xs text-ink/50">{picked.designation}</span>}
                  </span>
                </span>
                <button type="button" onClick={() => setPicked(null)} className="min-h-[32px] text-[13px] font-semibold text-accent hover:underline">
                  Change
                </button>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
                  <Input id="official-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search this year's members" className="pl-10" autoComplete="off" />
                </div>
                <ul role="listbox" aria-label="Members" className="mt-2 max-h-72 space-y-1 overflow-y-auto">
                  {matches.map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={false}
                        disabled={taken.has(m.id)}
                        onClick={() => setPicked(m)}
                        className={cn("flex w-full items-center gap-3 rounded-[10px] px-2 py-1.5 text-left hover:bg-hi/[0.06] disabled:cursor-not-allowed disabled:opacity-40")}
                      >
                        <Thumb photo={m.photo} name={m.name} size={36} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm text-hi">{m.name}</span>
                          {m.designation && <span className="block truncate text-xs text-ink/50">{m.designation}</span>}
                        </span>
                        {taken.has(m.id) && (
                          <span className="flex items-center gap-1 text-xs text-ink/60">
                            <Check className="h-3.5 w-3.5" /> Added
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                  {!matches.length && <li className="px-2 py-2 text-sm text-ink/50">No member matches.</li>}
                </ul>
              </>
            )}
          </FormField>
        ) : (
          <>
            <FormField label="Name" htmlFor="official-name">
              <Input id="official-name" name="name" required />
            </FormField>
            <ImageUploader name="photo" label="Photo (optional)" aspectRatio={3 / 4} />
          </>
        )}

        <label className="flex items-center gap-2 text-sm text-ink/75">
          <input type="checkbox" name="outsider" checked={outsider} onChange={(e) => setOutsider(e.target.checked)} className="h-4 w-4 accent-[#3fcfca]" />
          Not a club member (e.g. an outside coach)
        </label>

        <FormField label="Role" htmlFor="official-role">
          <Select id="official-role" name="role" defaultValue="Team In-Charge">
            {OFFICIAL_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </FormField>

        {state.error && <p role="alert" className="text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">{state.error}</p>}
        <SubmitButton pendingLabel="Adding…">Add official</SubmitButton>
      </form>
    </div>
  );
}

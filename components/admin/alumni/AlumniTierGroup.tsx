"use client";

import Image from "next/image";
import Link from "next/link";
import { Pencil, UserRound } from "lucide-react";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { MetaLine } from "@/components/admin/ui/Backstage";
import { alumniName } from "@/lib/alumni-relay";
import type { AlumniProfile } from "@/lib/types";

function AlumnusRow({ alumnus, onDelete }: { alumnus: AlumniProfile; onDelete: (id: string) => Promise<void> }) {
  const name = alumniName(alumnus.name);
  const now = alumnus.currentRole?.trim();
  // "Sub-Executive Member" is the plain seat, not a role (the Alumni page reads it the same way).
  const role = alumnus.team?.trim();
  const seat = role && !/^sub[\s-]*executive( member)?$/i.test(role) ? role : null;
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-2">
          {alumnus.photo ? <Image src={alumnus.photo} alt="" fill sizes="40px" className="object-cover object-top" /> : <UserRound aria-hidden className="h-4 w-4 text-ink/40" />}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-hi">{name}</p>
          <MetaLine className="truncate" items={[seat, now ? `Now: ${now}` : "No “Now” line"]} />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Link
          href={`/admin/dashboard/alumni/${alumnus.id}/edit`}
          aria-label={`Edit ${name}`}
          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Pencil className="h-4 w-4" />
        </Link>
        <ConfirmDeleteButton action={onDelete.bind(null, alumnus.id)} itemLabel={name} />
      </div>
    </div>
  );
}

export function AlumniTierGroup({
  tier,
  alumni,
  onReorder,
  onDelete,
}: {
  tier: AlumniProfile["tier"];
  alumni: AlumniProfile[];
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    // min-w-0: as a grid item it would otherwise grow to fit a long "Now" line.
    <div className="min-w-0">
      <h3 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/60">
        {tier} · {alumni.length}
      </h3>
      <SortableList items={alumni} onReorder={onReorder} renderItem={(alumnus) => <AlumnusRow alumnus={alumnus} onDelete={onDelete} />} />
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { Pencil, UserRound } from "lucide-react";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { HideMemberButton } from "@/components/admin/members/HideMemberButton";
import { Card, EmptyState, MetaLine, StatusChip } from "@/components/admin/ui/Backstage";
import { normaliseMemberName } from "@/lib/members-sheet";
import type { Member, MemberTier } from "@/lib/types";
import { cn } from "@/lib/utils";

type Hide = (id: string, hidden: boolean) => Promise<void>;

function MemberRow({ member, onDelete, onHide }: { member: Member; onDelete: (id: string) => Promise<void>; onHide: Hide }) {
  const name = normaliseMemberName(member.name);
  return (
    <div className="flex items-center justify-between gap-3">
      <div className={cn("flex min-w-0 items-center gap-3", member.isHidden && "opacity-60")}>
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-2">
          {member.photo ? <Image src={member.photo} alt="" fill sizes="40px" className="object-cover object-top" /> : <UserRound aria-hidden className="h-4 w-4 text-ink/40" />}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-hi">{name}</p>
          <MetaLine className="truncate" items={[member.designation, member.sport, member.department]} />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {member.isHidden && <StatusChip status="archived">Hidden</StatusChip>}
        <HideMemberButton name={name} hidden={member.isHidden} action={onHide.bind(null, member.id)} />
        <Link
          href={`/admin/dashboard/members/${member.id}/edit`}
          aria-label={`Edit ${name}`}
          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Pencil className="h-4 w-4" />
        </Link>
        <ConfirmDeleteButton action={onDelete.bind(null, member.id)} itemLabel={name} />
      </div>
    </div>
  );
}

export function MemberTierGroup({
  tier,
  members,
  onReorder,
  onDelete,
  onHide,
}: {
  tier: MemberTier;
  members: Member[];
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onHide: Hide;
}) {
  const hidden = members.filter((m) => m.isHidden).length;
  return (
    <Card label={`${tier} · ${members.length}${hidden ? ` (${hidden} hidden)` : ""}`}>
      {members.length === 0 ? (
        <EmptyState icon={UserRound} sentence={`No ${tier.toLowerCase()} members on this panel yet.`} />
      ) : (
        <SortableList items={members} onReorder={onReorder} renderItem={(member) => <MemberRow member={member} onDelete={onDelete} onHide={onHide} />} />
      )}
    </Card>
  );
}

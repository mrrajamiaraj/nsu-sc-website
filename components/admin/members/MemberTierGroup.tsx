"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import type { Member, MemberTier } from "@/lib/types";

function MemberRow({ member, onDelete }: { member: Member; onDelete: (id: string) => Promise<void> }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-hi">{member.name}</p>
        <p className="text-xs text-ink/50">{member.designation}</p>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href={`/admin/dashboard/members/${member.id}/edit`}
          className="rounded-full border border-hi/15 bg-hi/5 p-2 text-ink/75 hover:bg-hi/10"
        >
          <Pencil className="h-4 w-4" />
        </Link>
        <ConfirmDeleteButton action={onDelete.bind(null, member.id)} itemLabel={member.name} />
      </div>
    </div>
  );
}

export function MemberTierGroup({
  tier,
  members,
  onReorder,
  onDelete,
}: {
  tier: MemberTier;
  members: Member[];
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-hi">{tier}</h2>
      <div className="mt-3">
        {members.length === 0 ? (
          <p className="rounded-2xl border border-hi/10 bg-hi/[0.02] p-6 text-center text-sm text-ink/50">
            No {tier} members yet.
          </p>
        ) : (
          <SortableList
            items={members}
            onReorder={onReorder}
            renderItem={(member) => <MemberRow member={member} onDelete={onDelete} />}
          />
        )}
      </div>
    </div>
  );
}

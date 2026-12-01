"use client";

import Image from "next/image";
import Link from "next/link";
import { Pencil, UserRound, Users } from "lucide-react";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { EmptyState, StatusChip } from "@/components/admin/ui/Backstage";
import { normaliseName, parsePosition } from "@/lib/team-sheet";
import type { Player } from "@/lib/types";

// The squad in team-sheet order (drag to change it): photo, name with the captaincy mark,
// the role and number as the site reads them, and what's missing.
export function PlayerList({
  teamId,
  players,
  onReorder,
  onDelete,
}: {
  teamId: string;
  players: Player[];
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (playerId: string) => Promise<void>;
}) {
  if (!players.length) {
    return <EmptyState icon={Users} sentence="No players yet. Add the squad one player at a time." />;
  }

  return (
    <SortableList
      items={players}
      onReorder={onReorder}
      renderItem={(player) => {
        const parsed = parsePosition(player.position);
        const name = normaliseName(player.name);
        return (
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-2">
                {player.photo ? <Image src={player.photo} alt="" fill sizes="40px" className="object-cover object-top" /> : <UserRound aria-hidden className="h-4 w-4 text-ink/40" />}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-hi">
                  {name}
                  {parsed.captain && <span className="ml-2 rounded-full bg-[#3fcfca] px-1.5 py-0.5 font-display text-[11px] font-extrabold text-[#002e2c]">{parsed.captain}</span>}
                </p>
                <p className="truncate font-mono text-[11px] uppercase tracking-[0.1em] text-ink/50">
                  {[parsed.role ?? "No position", parsed.number && `#${parsed.number}`, player.gender].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {parsed.staff && <StatusChip status="warning" className="hidden sm:inline-flex">Staff</StatusChip>}
              {!player.photo && <StatusChip status="warning" className="hidden sm:inline-flex">No photo</StatusChip>}
              <Link
                href={`/admin/dashboard/teams/${teamId}/players/${player.id}/edit`}
                aria-label={`Edit ${name}`}
                className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <ConfirmDeleteButton action={onDelete.bind(null, player.id)} itemLabel={name} />
            </div>
          </div>
        );
      }}
    />
  );
}

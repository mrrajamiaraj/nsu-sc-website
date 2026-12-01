"use client";

import Image from "next/image";
import Link from "next/link";
import { Handshake, Pencil } from "lucide-react";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { Card, EmptyState, MetaLine, StatusChip, shortId } from "@/components/admin/ui/Backstage";
import type { Sponsor } from "@/lib/types";

// One plate on the kit wall: the logo on an off-white plate (like the public partner marquee),
// the name, its ID, and edit/delete.
function SponsorRow({ sponsor, onDelete }: { sponsor: Sponsor; onDelete: (id: string) => Promise<void> }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-[#f4f1ea] shadow-[inset_0_-2px_0_rgb(0_0_0/0.06)]">
          {sponsor.logo ? (
            <Image src={sponsor.logo} alt="" fill sizes="80px" className="object-contain p-1.5" />
          ) : (
            <span className="px-1 text-center font-display text-[11px] font-extrabold uppercase leading-none text-[#0b1a18]">{sponsor.name}</span>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-hi">{sponsor.name}</p>
          <MetaLine items={[`ID ${shortId(sponsor.id)}`, `#${sponsor.sortOrder + 1}`]} />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {!sponsor.logo && <StatusChip status="warning">No logo</StatusChip>}
        <Link
          href={`/admin/dashboard/sponsors/${sponsor.id}/edit`}
          aria-label={`Edit ${sponsor.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Pencil className="h-4 w-4" />
        </Link>
        <ConfirmDeleteButton action={onDelete.bind(null, sponsor.id)} itemLabel={sponsor.name} />
      </div>
    </div>
  );
}

export function SponsorCategoryGroup({
  title,
  sponsors,
  onReorder,
  onDelete,
}: {
  title: string;
  sponsors: Sponsor[];
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    <Card label={`${title} · ${sponsors.length}`}>
      {sponsors.length === 0 ? (
        <EmptyState icon={Handshake} sentence={`No ${title.toLowerCase()} yet. Add the first plate to the kit wall.`} />
      ) : (
        <SortableList items={sponsors} onReorder={onReorder} renderItem={(sponsor) => <SponsorRow sponsor={sponsor} onDelete={onDelete} />} />
      )}
    </Card>
  );
}

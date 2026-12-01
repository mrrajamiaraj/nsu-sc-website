"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { MetaLine, StatusChip } from "@/components/admin/ui/Backstage";
import { relayTerm } from "@/lib/alumni-relay";
import type { AlumniClassYear } from "@/lib/types";

export function ClassYearList({
  classYears,
  counts,
  onReorder,
  onDelete,
}: {
  classYears: AlumniClassYear[];
  /** People on each class year, by id. */
  counts: Record<string, number>;
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    <SortableList
      items={classYears}
      onReorder={onReorder}
      renderItem={(year) => {
        const term = relayTerm(year.label);
        const n = counts[year.id] ?? 0;
        const label = year.label || "(no label)";
        return (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-[20px] font-extrabold uppercase leading-none text-hi">{label}</p>
                {!term && <StatusChip status="warning">Not a term</StatusChip>}
              </div>
              <MetaLine
                className="mt-1"
                items={[
                  `${n} ${n === 1 ? "person" : "people"}`,
                  !term ? "Skipped on the Alumni page" : n === 0 ? "Not on the site until someone is added" : `Panel ${term.label} on the site`,
                ]}
              />
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/admin/dashboard/alumni/class-years/${year.id}/edit`}
                aria-label={`Rename ${label}`}
                className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <ConfirmDeleteButton action={onDelete.bind(null, year.id)} itemLabel={label} />
            </div>
          </div>
        );
      }}
    />
  );
}

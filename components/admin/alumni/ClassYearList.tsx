"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import type { AlumniClassYear } from "@/lib/types";

export function ClassYearList({
  classYears,
  onReorder,
  onDelete,
}: {
  classYears: AlumniClassYear[];
  onReorder: (orderedIds: string[]) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    <SortableList
      items={classYears}
      onReorder={onReorder}
      renderItem={(year) => (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-hi">{year.label}</p>
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/dashboard/alumni/class-years/${year.id}/edit`}
              className="rounded-full border border-hi/15 bg-hi/5 p-2 text-ink/75 hover:bg-hi/10"
            >
              <Pencil className="h-4 w-4" />
            </Link>
            <ConfirmDeleteButton action={onDelete.bind(null, year.id)} itemLabel={year.label} />
          </div>
        </div>
      )}
    />
  );
}

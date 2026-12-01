"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { restoreDeleted, restoreVersion } from "@/app/admin/dashboard/history-actions";

/** Restore a deleted item (Bench, by transaction) or an earlier version (History, by revision). */
export function RestoreButton({ txid, revisionId, label = "Restore" }: { txid?: number; revisionId?: number; label?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);

  const run = () =>
    start(async () => {
      const result = txid !== undefined ? await restoreDeleted(txid) : await restoreVersion(revisionId!);
      if (result.failed || result.error) setNote(result.error ?? "Couldn't restore everything.");
      else {
        setNote("Restored.");
        router.refresh();
      }
    });

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={run}
        disabled={pending}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-hi/15 px-3 text-sm text-ink/85 hover:bg-hi/5 disabled:opacity-60"
      >
        <RotateCcw aria-hidden className="h-4 w-4" />
        {pending ? "Restoring…" : label}
      </button>
      {note && <span role="status" className="text-xs text-ink/60">{note}</span>}
    </span>
  );
}

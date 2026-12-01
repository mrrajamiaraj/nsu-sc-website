"use client";

import { useState, useTransition } from "react";
import { buttonClass } from "@/components/admin/ui/Backstage";

// Making a panel active swaps the whole Members page, so it takes a second click.
export function ActivatePanelButton({ panelId, panelName, action }: { panelId: string; panelName: string; action: (id: string) => Promise<void> }) {
  const [isPending, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);

  if (!asking)
    return (
      <button type="button" onClick={() => setAsking(true)} className={buttonClass("secondary", "sm")}>
        Make active
      </button>
    );

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Make ${panelName} active`}>
      <span className="text-[13px] text-ink/75">Show {panelName} on the Members page?</span>
      <button type="button" disabled={isPending} onClick={() => startTransition(() => action(panelId))} className={buttonClass("primary", "sm")}>
        {isPending ? "Switching..." : "Yes, make active"}
      </button>
      <button type="button" disabled={isPending} onClick={() => setAsking(false)} className={buttonClass("ghost", "sm")}>
        Cancel
      </button>
    </div>
  );
}

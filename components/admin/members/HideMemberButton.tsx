"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useCan } from "@/components/admin/AccessProvider";

/** Takes a member off the public site, or puts them back. The record itself isn't touched. */
export function HideMemberButton({ name, hidden, action }: { name: string; hidden: boolean; action: (hide: boolean) => Promise<void> }) {
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  // Hidden for admins without Edit here (the action and the database refuse it anyway).
  if (!useCan("edit")) return null;

  const label = hidden ? `Show ${name} on the site` : `Hide ${name} from the site`;
  const Icon = pending ? Loader2 : hidden ? Eye : EyeOff;
  const press = () =>
    start(async () => {
      setFailed(false);
      try {
        await action(!hidden);
      } catch {
        setFailed(true);
      }
    });

  return (
    <>
      {failed && (
        <span role="alert" className="text-[12px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
          Not saved
        </span>
      )}
      <button
        type="button"
        onClick={press}
        disabled={pending}
        aria-label={label}
        title={label}
        className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Icon aria-hidden className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
      </button>
    </>
  );
}

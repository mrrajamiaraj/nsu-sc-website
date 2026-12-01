"use client";

import { useState, useTransition } from "react";
import { Download, Loader2, Play } from "lucide-react";
import { buttonClass } from "@/components/admin/ui/Backstage";
import { cn } from "@/lib/utils";

const errorText = "text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]";

/** Asks the server for a 10-minute signed link, then opens it (the browser saves the file). */
export function DownloadButton({ backupKey, action }: { backupKey: string; action: (key: string) => Promise<{ url?: string; error?: string }> }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const res: { url?: string; error?: string } = await action(backupKey).catch((e: unknown) => ({ error: e instanceof Error ? e.message : "Couldn't make the link." }));
            if (res.url) window.location.assign(res.url);
            else setError(res.error ?? "Couldn't make the link.");
          })
        }
        className={cn(buttonClass("secondary", "sm"))}
      >
        {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Download aria-hidden className="h-4 w-4" />}
        Download
      </button>
      {error && (
        <span role="alert" className={errorText}>
          {error}
        </span>
      )}
    </span>
  );
}

/** "Run backup now": starts the GitHub workflow; the new file shows up a few minutes later. */
export function RunNowButton({ action, disabled }: { action: () => Promise<{ ok?: true; error?: string }>; disabled?: boolean }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok?: true; error?: string } | null>(null);
  return (
    <span className="flex flex-col items-start gap-1.5 sm:items-end">
      <button
        type="button"
        disabled={pending || disabled || result?.ok}
        onClick={() =>
          start(async () => {
            const res: { ok?: true; error?: string } = await action().catch((e: unknown) => ({ error: e instanceof Error ? e.message : "Couldn't start it." }));
            setResult(res);
          })
        }
        className={cn(buttonClass("primary"))}
      >
        {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Play aria-hidden className="h-4 w-4" />}
        Run backup now
      </button>
      {result?.ok && (
        <span role="status" className="text-[13px] text-ink/70">
          Started. Check back in about 3 minutes.
        </span>
      )}
      {result?.error && (
        <span role="alert" className={errorText}>
          {result.error}
        </span>
      )}
    </span>
  );
}

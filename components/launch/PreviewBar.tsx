"use client";

import { useEffect, useState } from "react";
import { modeAt, readState } from "@/lib/launch/state";

/** For an admin with a preview pass: says that everyone else is looking at the countdown. */
export function PreviewBar() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    let gone = false;
    fetch("/api/launch/state", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const state = readState(raw);
        if (!gone && state && modeAt(state, Date.parse(raw.server_now)) !== "live") setShown(true);
      })
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, []);
  if (!shown) return null;

  const exit = async () => {
    await fetch("/api/launch/preview", { method: "DELETE" }).catch(() => undefined);
    window.location.reload();
  };
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-[60] flex min-h-[36px] flex-wrap items-center justify-center gap-x-3 bg-[#3fcfca] px-4 py-1 text-center text-[13px] font-medium leading-tight text-[#002e2c] [font-family:var(--font-home),system-ui,sans-serif]">
      <span>
        <strong className="font-mono text-[11px] font-bold uppercase tracking-[0.14em]">Preview</strong> · Visitors see the countdown
      </span>
      <button type="button" onClick={() => void exit()} className="min-h-[28px] rounded px-1 font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#002e2c]">
        Exit preview
      </button>
    </div>
  );
}

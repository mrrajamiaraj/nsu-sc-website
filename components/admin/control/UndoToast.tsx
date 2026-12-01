"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, X } from "lucide-react";
import { undoLastDelete } from "@/app/admin/dashboard/history-actions";

/** Fired by ConfirmDeleteButton after a delete succeeds. */
export const DELETED_EVENT = "nsusc:deleted";
export const announceDelete = (label: string) => window.dispatchEvent(new CustomEvent(DELETED_EVENT, { detail: label }));

const SECONDS = 10;

/**
 * "Removed Md Rahim · Undo" for 10 seconds after any delete. Undo puts the record (and anything
 * deleted with it) back from the change history; later it can still be restored from the Bench.
 */
export function UndoToast() {
  const router = useRouter();
  const [label, setLabel] = useState<string | null>(null);
  const [left, setLeft] = useState(SECONDS);
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const timer = useRef<number>();

  useEffect(() => {
    const onDelete = (e: Event) => {
      setLabel((e as CustomEvent<string>).detail);
      setLeft(SECONDS);
      setStatus("idle");
    };
    window.addEventListener(DELETED_EVENT, onDelete);
    return () => window.removeEventListener(DELETED_EVENT, onDelete);
  }, []);

  useEffect(() => {
    if (!label || status !== "idle") return;
    timer.current = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => window.clearInterval(timer.current);
  }, [label, status]);

  useEffect(() => {
    if (left <= 0 && status === "idle") setLabel(null);
  }, [left, status]);

  const undo = async () => {
    setStatus("working");
    try {
      const result = await undoLastDelete();
      if (result.restored > 0 && !result.failed) {
        setStatus("done");
        setMessage("Restored.");
        router.refresh();
      } else {
        setStatus("error");
        setMessage(result.error ?? "Couldn't undo. Try the Bench.");
      }
    } catch {
      setStatus("error");
      setMessage("Couldn't undo. Try the Bench.");
    }
    window.setTimeout(() => setLabel(null), 4000);
  };

  if (!label) return null;
  return (
    <div role="status" aria-live="polite" className="fixed bottom-4 left-1/2 z-[80] flex w-[min(92vw,440px)] -translate-x-1/2 items-center gap-3 rounded-xl border border-hi/15 bg-surface px-4 py-3 shadow-2xl">
      <p className="min-w-0 flex-1 truncate text-sm text-ink/85">{status === "idle" || status === "working" ? `Removed ${label}` : message}</p>
      {status === "idle" && (
        <button type="button" onClick={undo} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-accent px-3 text-sm font-semibold text-night-950 hover:opacity-90">
          <RotateCcw aria-hidden className="h-4 w-4" /> Undo <span className="font-mono text-xs opacity-70">{left}</span>
        </button>
      )}
      {status === "working" && <span className="text-sm text-ink/60">Restoring…</span>}
      <button type="button" onClick={() => setLabel(null)} aria-label="Dismiss" className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/55 hover:text-hi">
        <X aria-hidden className="h-4 w-4" />
      </button>
    </div>
  );
}

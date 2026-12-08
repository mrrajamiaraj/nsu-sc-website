"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { useCan } from "@/components/admin/AccessProvider";
import { Card, StatusChip, buttonClass, type Status } from "@/components/admin/ui/Backstage";
import { cn } from "@/lib/utils";

// The Backstage editor template: the form in numbered section cards on the left, a sticky LIVE
// CARD on the right showing the item as the public site will (above the form on tablets and
// phones), and a sticky save bar at the bottom (edge to edge of the shell's content padding). Everything sits inside the form, so the save bar
// submits it; ⌘S / Ctrl S saves from anywhere on the page.

export function EditorGrid({ children, live }: { children: ReactNode; live: ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="order-2 min-w-0 space-y-6 lg:order-1">{children}</div>
      <aside className="order-1 min-w-0 lg:sticky lg:top-2 lg:order-2">
        <Card label="Live card" className="!p-4 sm:!p-5">
          {live}
          <p className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink/45">As it will look on the site</p>
        </Card>
      </aside>
    </div>
  );
}

export function SaveBar({
  status,
  statusLabel,
  cancelHref,
  submitLabel,
  error,
}: {
  status: Status;
  statusLabel?: string;
  cancelHref: string;
  submitLabel: string;
  error?: string;
}) {
  const bar = useRef<HTMLDivElement>(null);
  // View-only admins see the form but get no Save (the server would refuse it anyway).
  const canEdit = useCan("edit");

  // ⌘S / Ctrl S saves this form.
  useEffect(() => {
    if (!canEdit) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        bar.current?.closest("form")?.requestSubmit();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [canEdit]);

  return (
    <div
      ref={bar}
      className="sticky bottom-0 z-20 -mx-4 mt-8 border-t border-hi/10 bg-page/90 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md sm:-mx-6 sm:px-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <StatusChip status={status}>{statusLabel}</StatusChip>
        {!canEdit ? (
          <p className="text-[13px] text-ink/65">View only: your access doesn&apos;t include changing this.</p>
        ) : error ? (
          <p role="alert" className="text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
            {error}
          </p>
        ) : (
          <p className="hidden font-mono text-[11px] uppercase tracking-[0.1em] text-ink/45 sm:block">⌘S / Ctrl S saves</p>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Link href={cancelHref} className={cn(buttonClass("ghost"))}>
            {canEdit ? "Cancel" : "Back"}
          </Link>
          {canEdit && <SubmitButton>{submitLabel}</SubmitButton>}
        </div>
      </div>
    </div>
  );
}

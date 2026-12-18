"use client";

import Link from "@/components/ui/WarmLink";
import { createContext, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { Check, Pencil, Plus, X } from "lucide-react";
import type { RecordCheck } from "@/lib/events-series";
import { MONO } from "@/components/events/season/parts";
import { cn } from "@/lib/utils";
import { useAdminSession } from "@/lib/admin/use-admin-session";

// Admin-only layer on a public, static page. The server never reads cookies here: the browser
// checks for a signed-in admin session after the page has loaded, and only then shows the floating
// toolbar, the record meter and the dashed "+ Add …" slots. Visitors never see any of it.

type AdminState = { on: boolean; editHref: string };
const Ctx = createContext<AdminState>({ on: false, editHref: "/admin/dashboard/events" });
export const useAdmin = () => useContext(Ctx);

export function AdminProvider({ editHref, checks, children }: { editHref: string; checks: RecordCheck[]; children: ReactNode }) {
  const on = useAdminSession();
  return (
    <Ctx.Provider value={{ on, editHref }}>
      {children}
      {on && <Toolbar editHref={editHref} checks={checks} />}
    </Ctx.Provider>
  );
}

/** A dashed placeholder where a section would be, for admins only: "+ Add results". */
export function Ghost({ label, className }: { label: string; className?: string }) {
  const { on, editHref } = useAdmin();
  if (!on) return null;
  return (
    <Link href={editHref} className={cn("mt-10 flex min-h-[88px] items-center justify-center gap-2 rounded-[6px] border-2 border-dashed border-accent/35 text-[15px] font-semibold text-accent/80 transition hover:border-accent hover:bg-accent/[0.05] hover:text-accent", className)}>
      <Plus aria-hidden className="h-4 w-4" />
      {label}
    </Link>
  );
}

function Toolbar({ editHref, checks }: { editHref: string; checks: RecordCheck[] }) {
  const [open, setOpen] = useState(false);
  const done = checks.filter((c) => c.done).length;
  const pct = Math.round((done / Math.max(1, checks.length)) * 100);
  return (
    <div data-page-admin-toolbar className="contact-page fixed bottom-[calc(1.25rem+var(--safe-b))] right-[calc(1.25rem+var(--safe-r))] z-[120] flex flex-col items-end gap-2 [font-family:var(--font-home),system-ui,sans-serif]">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="w-72 rounded-xl border border-hi/15 bg-deep p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.16em] text-ink/70")}>Season record</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-hi/10">
                <X aria-hidden className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-2 space-y-1.5">
              {checks.map((c) => (
                <li key={c.key} className={cn("flex items-center gap-2 text-[14px]", c.done ? "text-ink" : "text-ink/55")}>
                  <span className={cn("flex h-4 w-4 items-center justify-center rounded-full border", c.done ? "border-accent bg-[#3fcfca] text-[#002e2c]" : "border-hi/30")}>{c.done && <Check aria-hidden className="h-3 w-3" />}</span>
                  {c.label}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex items-center gap-1 rounded-full border border-hi/15 bg-deep/95 p-1.5 pl-3 text-ink shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur">
        <span className={cn(MONO, "text-[10px] font-bold uppercase tracking-[0.18em] text-accent")}>Admin</span>
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="ml-2 flex min-h-[36px] items-center gap-2 rounded-full px-3 text-[13px] font-semibold hover:bg-hi/10" title="What's on record for this season">
          <span aria-hidden className="relative h-1.5 w-14 overflow-hidden rounded-full bg-hi/15">
            <span className="absolute inset-y-0 left-0 rounded-full bg-[#3fcfca]" style={{ width: `${pct}%` }} />
          </span>
          {pct}% complete
        </button>
        <Link href={editHref} className="flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#3fcfca] px-4 text-[13px] font-semibold text-[#002e2c] hover:bg-[#6fe0dc]">
          <Pencil aria-hidden className="h-3.5 w-3.5" />
          Edit season
        </Link>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { Check, Pencil, Plus, X } from "lucide-react";
import type { RecordCheck } from "@/lib/events-series";
import { MONO } from "@/components/events/season/parts";
import { cn } from "@/lib/utils";

// Admin-only layer on a public, static page. The server never reads cookies here: the browser
// checks for a signed-in session after the page has loaded, and only then shows the floating
// toolbar, the record meter and the dashed "+ Add …" slots. Visitors never see any of it.

type AdminState = { on: boolean; editHref: string };
const Ctx = createContext<AdminState>({ on: false, editHref: "/admin/dashboard/events" });
export const useAdmin = () => useContext(Ctx);

function useSignedIn(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // No auth cookie, no work (and no Supabase code downloaded) for visitors.
    if (!/sb-[^=]+-auth-token/.test(document.cookie)) return;
    let alive = true;
    import("@supabase/ssr")
      .then(({ createBrowserClient }) => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!).auth.getSession())
      .then(({ data }) => alive && setOn(Boolean(data.session)))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return on;
}

export function AdminProvider({ editHref, checks, children }: { editHref: string; checks: RecordCheck[]; children: ReactNode }) {
  const on = useSignedIn();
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
    <Link href={editHref} className={cn("mt-10 flex min-h-[88px] items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#3fcfca]/35 text-[15px] font-semibold text-[#3fcfca]/80 transition hover:border-[#3fcfca] hover:bg-[#3fcfca]/[0.05] hover:text-[#3fcfca]", className)}>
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
    <div className="contact-page fixed bottom-[calc(1.25rem+var(--safe-b))] right-[calc(1.25rem+var(--safe-r))] z-[120] flex flex-col items-end gap-2 [font-family:var(--font-home),system-ui,sans-serif]">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="w-72 rounded-xl border border-white/15 bg-[#0b1a18] p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className={cn(MONO, "text-[11px] font-bold uppercase tracking-[0.16em] text-[#f5f1e8]/70")}>Season record</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10">
                <X aria-hidden className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-2 space-y-1.5">
              {checks.map((c) => (
                <li key={c.key} className={cn("flex items-center gap-2 text-[14px]", c.done ? "text-[#f5f1e8]" : "text-[#f5f1e8]/55")}>
                  <span className={cn("flex h-4 w-4 items-center justify-center rounded-full border", c.done ? "border-[#3fcfca] bg-[#3fcfca] text-[#002e2c]" : "border-white/30")}>{c.done && <Check aria-hidden className="h-3 w-3" />}</span>
                  {c.label}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#0b1a18]/95 p-1.5 pl-3 text-[#f5f1e8] shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur">
        <span className={cn(MONO, "text-[10px] font-bold uppercase tracking-[0.18em] text-[#3fcfca]")}>Admin</span>
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="ml-2 flex min-h-[36px] items-center gap-2 rounded-full px-3 text-[13px] font-semibold hover:bg-white/10" title="What's on record for this season">
          <span aria-hidden className="relative h-1.5 w-14 overflow-hidden rounded-full bg-white/15">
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

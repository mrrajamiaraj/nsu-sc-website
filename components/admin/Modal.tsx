"use client";

import { useEffect, useId, type ReactNode } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { X } from "lucide-react";

// A centred card over a blurred backdrop; a bottom sheet on phones. Esc or the backdrop closes it.
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[120] flex items-end justify-center bg-page/60 backdrop-blur-sm sm:items-center sm:px-4"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="w-full max-w-md rounded-t-[18px] border border-hi/10 bg-surface p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_24px_60px_-20px_rgb(var(--c-shadow)/0.7)] sm:rounded-[14px] sm:pb-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 id={titleId} className="font-display text-xl font-bold uppercase tracking-wide text-hi">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mr-2 -mt-1 flex h-9 w-9 items-center justify-center rounded-[10px] text-ink/60 hover:bg-hi/[0.06] hover:text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

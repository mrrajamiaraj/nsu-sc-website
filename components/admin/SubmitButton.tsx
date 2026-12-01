"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Check, Loader2 } from "lucide-react";
import { buttonClass } from "@/components/admin/ui/Backstage";
import s from "@/components/admin/ui/backstage.module.css";
import { cn } from "@/lib/utils";

// Spinner while the form saves, then a check for a moment ("Saved").
export function SubmitButton({
  children,
  pendingLabel = "Saving…",
  doneLabel = "Saved",
  variant = "primary",
  className,
}: {
  children: ReactNode;
  pendingLabel?: string;
  doneLabel?: string;
  variant?: "primary" | "danger";
  className?: string;
}) {
  const { pending } = useFormStatus();
  const was = useRef(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (was.current && !pending) {
      setDone(true);
      const t = window.setTimeout(() => setDone(false), 1600);
      was.current = false;
      return () => window.clearTimeout(t);
    }
    was.current = pending;
  }, [pending]);

  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={cn(buttonClass(variant), done && s.saved, className)}>
      {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : done ? <Check aria-hidden className="h-4 w-4" /> : null}
      {pending ? pendingLabel : done ? doneLabel : children}
    </button>
  );
}

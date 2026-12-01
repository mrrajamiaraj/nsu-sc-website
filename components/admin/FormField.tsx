import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Label above, helper under, error in red. `count`/`max` show a character counter (SEO fields);
// it turns amber near the limit and red past it.
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  count,
  max,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  count?: number;
  max?: number;
  children: ReactNode;
}) {
  const counter = max !== undefined && count !== undefined;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[13px] font-semibold text-ink/85">
          {label}
        </label>
        {counter && (
          <span
            aria-live="polite"
            className={cn("font-mono text-[11px] tabular-nums", count > max ? "text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]" : count > max * 0.9 ? "text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]" : "text-ink/45")}
          >
            {count}/{max}
          </span>
        )}
      </div>
      <div className="mt-1.5">{children}</div>
      {hint && !error && <p className="mt-1.5 text-[12px] leading-snug text-ink/55">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1.5 text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
          {error}
        </p>
      )}
    </div>
  );
}

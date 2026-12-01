import Link from "next/link";
import type { AuditRow, CommentaryLine } from "@/lib/admin/commentary";
import { cn } from "@/lib/utils";

export type AuditDay = {
  day: string;
  entries: { row: AuditRow; line: CommentaryLine }[];
};

const TONE: Record<CommentaryLine["tone"], string> = {
  create: "bg-[#4ade80]",
  update: "bg-accent",
  delete: "bg-[#F87171]",
  login: "bg-ink/40",
  other: "bg-ink/40",
};

// One card per day; each line: Dhaka time, a dot for the kind of change, the sentence (linked
// to the record while it exists) and the raw action with who did it.
export function AuditDays({ days }: { days: AuditDay[] }) {
  return (
    <div className="space-y-6">
      {days.map(({ day, entries }) => (
        <section key={day} aria-label={day} className="rounded-[14px] border border-hi/[0.08] bg-surface p-5 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)] sm:p-6">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">{day}</h2>
          <ol className="mt-3 divide-y divide-hi/[0.06]">
            {entries.map(({ row, line }) => (
              <li key={row.id} className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-baseline gap-x-3 py-2.5 sm:grid-cols-[3.25rem_minmax(0,1fr)_auto]">
                <span className="font-mono text-[12px] tabular-nums text-ink/55">{line.time}</span>
                <span className="flex min-w-0 items-baseline gap-2.5">
                  <span aria-hidden className={cn("relative top-[-1px] inline-block h-2 w-2 shrink-0 rounded-full", TONE[line.tone])} />
                  {line.href ? (
                    <Link
                      href={line.href}
                      className="min-w-0 text-[14.5px] text-hi underline-offset-4 hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {line.text}
                    </Link>
                  ) : (
                    <span className={cn("min-w-0 text-[14.5px]", row.action === "LOGIN_FAILED" ? "text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]" : "text-hi")}>
                      {line.text}
                    </span>
                  )}
                </span>
                <span className="col-start-2 truncate font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink/40 sm:col-start-3 sm:max-w-[16rem] sm:text-right">
                  {row.action}
                  {row.actor_label ? ` · ${row.actor_label}` : ""}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { SplitFlap } from "@/components/admin/control/SplitFlap";
import { cn } from "@/lib/utils";
import s from "./backstage.module.css";

// The Backstage kit: the admin's page header, cards, buttons, status chips and data layer.
// Same tokens and type as the public site (teal accent, Barlow Condensed titles, Inter UI,
// mono labels), plus the marks only the backstage uses: section numbers, edit frames, mono
// metadata and status chips.

export const editFrame = s.frame;
export const editFrameRow = s.frameRow;

// ---- Two-line page title: line 1 solid, line 2 teal outline (the site's page-title style).

export function PageHeader({
  eyebrow,
  title,
  outline,
  subline,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  outline: string;
  subline?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-4", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)] font-extrabold uppercase leading-[0.9] text-hi">
          {title}
          <span className="block text-transparent [-webkit-text-stroke:1.5px_rgb(var(--c-accent))]">{outline}</span>
        </h1>
        {subline && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink/65">{subline}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

// ---- Stat strip: three or four split-flap counters for the module.

export function StatStrip({ stats }: { stats: { label: string; value: number; tone?: "warn" }[] }) {
  return (
    <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-[14px] border border-hi/10 bg-surface px-4 py-3 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]">
          <dt className={cn("font-mono text-[11px] uppercase tracking-[0.14em]", stat.tone === "warn" && stat.value > 0 ? "text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]" : "text-ink/60")}>{stat.label}</dt>
          <dd className="mt-2">
            <SplitFlap value={stat.value} digits={Math.max(2, String(stat.value).length)} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

// ---- Card with a mono section label ("01 · Details") and an optional action row.

export function Card({
  number,
  label,
  title,
  actions,
  children,
  className,
  frame = false,
}: {
  number?: string;
  label?: string;
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Teal corner brackets on hover: this card is editable. */
  frame?: boolean;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-[14px] border border-hi/[0.08] bg-surface p-5 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)] sm:p-6",
        frame && s.frame,
        className,
      )}
    >
      {(label || title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {label && (
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">
                {number && <span className="text-accent">{number} · </span>}
                {label}
              </p>
            )}
            {title && <h2 className="mt-1 font-display text-xl font-bold uppercase tracking-wide text-hi">{title}</h2>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

// ---- Buttons: primary (teal fill, dark text), secondary (outline), ghost, danger (red outline).

type Variant = "primary" | "secondary" | "ghost" | "danger";
const VARIANT: Record<Variant, string> = {
  primary: "bg-[#3fcfca] text-[#002e2c] hover:bg-[#6fe0dc] font-semibold",
  secondary: "border border-hi/20 text-hi hover:border-hi/40 hover:bg-hi/[0.05] font-semibold",
  ghost: "text-ink/75 hover:bg-hi/[0.06] hover:text-hi font-medium",
  danger: "border border-[#F87171]/50 text-[#F87171] hover:bg-[#F87171]/10 font-semibold [[data-theme=light]_&]:border-[#B91C1C]/50 [[data-theme=light]_&]:text-[#B91C1C]",
};
export const buttonClass = (variant: Variant = "primary", size: "md" | "sm" = "md") =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-[10px] text-[14px] transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page",
    size === "md" ? "h-11 px-4" : "h-9 px-3 text-[13px]",
    VARIANT[variant],
  );

export function AdminButton({
  href,
  variant = "primary",
  size = "md",
  icon: Icon,
  children,
  className,
  ...rest
}: {
  href?: string;
  variant?: Variant;
  size?: "md" | "sm";
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  const body = (
    <>
      {Icon && <Icon aria-hidden className="h-4 w-4" />}
      {children}
    </>
  );
  if (href)
    return (
      <Link href={href} className={cn(buttonClass(variant, size), className)}>
        {body}
      </Link>
    );
  return (
    <button type="button" className={cn(buttonClass(variant, size), className)} {...rest}>
      {body}
    </button>
  );
}

// ---- Status chips: mono caps, 1px border in the status colour, never a fill.

export type Status = "live" | "published" | "draft" | "scheduled" | "warning" | "error" | "archived";
const STATUS: Record<Status, string> = {
  live: "border-accent/70 text-accent",
  published: "border-accent/70 text-accent",
  draft: "border-ink/35 text-ink/60",
  scheduled: "border-[#7DD3FC]/60 text-[#7DD3FC] [[data-theme=light]_&]:border-[#0369A1]/60 [[data-theme=light]_&]:text-[#0369A1]",
  warning: "border-[#FBBF24]/60 text-[#FBBF24] [[data-theme=light]_&]:border-[#B45309]/60 [[data-theme=light]_&]:text-[#B45309]",
  error: "border-[#F87171]/60 text-[#F87171] [[data-theme=light]_&]:border-[#B91C1C]/60 [[data-theme=light]_&]:text-[#B91C1C]",
  archived: "border-ink/25 text-ink/50",
};
export function StatusChip({ status, children, className }: { status: Status; children?: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-[6px] border px-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]", STATUS[status], className)}>
      {(status === "live" || status === "published") && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children ?? status}
    </span>
  );
}

// ---- Data layer: mono metadata the public never sees ("ID 7F3A · Updated 2h ago").

export const shortId = (id: string) => id.replace(/-/g, "").slice(0, 6).toUpperCase();

export function ago(iso: string | null | undefined, now = Date.now()): string | null {
  if (!iso) return null;
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (Number.isNaN(s)) return null;
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  const mo = Math.round(d / 30);
  return mo < 12 ? `${mo}mo ago` : `${Math.round(mo / 12)}y ago`;
}

export function MetaLine({ items, className }: { items: (string | null | undefined | false)[]; className?: string }) {
  const shown = items.filter(Boolean) as string[];
  if (shown.length === 0) return null;
  return <p className={cn("font-mono text-[11px] uppercase tracking-[0.1em] text-ink/50", className)}>{shown.join(" · ")}</p>;
}

// ---- Empty state: the module's motif, one sentence, one action.

export function EmptyState({ icon: Icon, sentence, action }: { icon: LucideIcon; sentence: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[14px] border border-dashed border-hi/15 px-6 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-hi/10 bg-surface-2 text-accent">
        <Icon className="h-7 w-7" strokeWidth={1.5} />
      </span>
      <p className="mt-4 max-w-sm text-[15px] text-ink/70">{sentence}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn("block", s.skeleton, className)} />;
}

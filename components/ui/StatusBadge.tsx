import { cn } from "@/lib/utils";
import type { EventStatus } from "@/lib/types";

const statusClasses: Record<EventStatus, string> = {
  Upcoming: "bg-blue-500/15 text-accent ring-1 ring-inset ring-accent/20",
  Running: "bg-green-500/15 text-green-300 ring-1 ring-inset ring-green-400/20",
  Finished: "bg-ink/8 text-ink/75 ring-1 ring-inset ring-ink/12",
};

const STATUS_LABELS: Record<EventStatus, string> = {
  Upcoming: "Upcoming",
  Running: "Live now",
  Finished: "Finished",
};

export function StatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
        statusClasses[status],
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", status === "Running" ? "bg-green-400 animate-pulse" : "bg-current")} />
      {STATUS_LABELS[status]}
    </span>
  );
}

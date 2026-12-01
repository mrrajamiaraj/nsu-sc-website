import type { ReactNode } from "react";
import { editFrameRow } from "@/components/admin/ui/Backstage";
import { cn } from "@/lib/utils";

// The Backstage table: a card with a sticky mono header, zebra rows, and teal corner brackets on
// the row under the pointer (an edit frame). Row actions can appear on hover with `group`.
export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="min-w-0 max-w-full overflow-x-auto rounded-[14px] border border-hi/[0.08] bg-surface shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]">
      <table className="w-full min-w-max border-separate border-spacing-0 text-left text-[14px]">{children}</table>
    </div>
  );
}

export function TableHead({ columns }: { columns: string[] }) {
  return (
    <thead>
      <tr>
        {columns.map((col) => (
          <th
            key={col}
            scope="col"
            className="sticky top-0 z-[1] border-b border-hi/10 bg-surface px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55 first:rounded-tl-[14px] last:rounded-tr-[14px]"
          >
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody className="[&>tr:nth-child(even)]:bg-hi/[0.02]">{children}</tbody>;
}

export function TableRow({ children, className }: { children: ReactNode; className?: string }) {
  return <tr className={cn("group text-ink/85 transition-colors", editFrameRow, className)}>{children}</tr>;
}

export function TableCell({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn("border-b border-hi/[0.05] px-4 py-3 align-middle", className)}>{children}</td>;
}

export function EmptyState({ message }: { message: string }) {
  return <p className="px-4 py-12 text-center text-[14px] text-ink/55">{message}</p>;
}

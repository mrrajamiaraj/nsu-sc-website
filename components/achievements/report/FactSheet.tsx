"use client";

import Link from "@/components/ui/WarmLink";
import { useId, useState } from "react";
import { m as motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowUpRight } from "lucide-react";
import { ANTON, EASE } from "@/components/achievements/report/shared";
import type { Fact } from "@/lib/trophy";
import { cn } from "@/lib/utils";

function Cell({ fact, index }: { fact: Fact; index: number }) {
  const reduce = useReducedMotion();
  const [tip, setTip] = useState(false);
  const tipId = useId();
  const show = () => setTip(true);
  const hide = () => setTip(false);

  const body = (
    <>
      <span className="block text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/50">{fact.label}</span>
      {/* Split-flap: the value drops in from its top hinge when the sheet scrolls into view. */}
      <span className="mt-1.5 block [perspective:400px]">
        <motion.span
          className={cn(ANTON, "block origin-top text-[24px] leading-[1.05] text-ink")}
          initial={reduce ? false : { rotateX: -92, opacity: 0 }}
          whileInView={{ rotateX: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.5, delay: index * 0.08, ease: EASE }}
        >
          {fact.value}
        </motion.span>
      </span>
      {fact.href && (
        <ArrowUpRight aria-hidden className="absolute right-3 top-3 h-4 w-4 text-accent opacity-0 transition duration-150 group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100" />
      )}
      <span
        id={tipId}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute inset-x-2 bottom-[calc(100%+8px)] z-20 rounded-md border border-hi/10 bg-[#f5f1e8] px-3 py-2 text-[13px] font-medium normal-case leading-snug tracking-normal text-[#0b2524] shadow-lg transition duration-150",
          tip ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
        )}
      >
        {fact.note}
      </span>
    </>
  );

  const cell = "group relative block h-full min-h-[92px] bg-page px-4 py-4 text-left transition-colors duration-150 hover:bg-[#123b38] focus-visible:bg-[#123b38]";
  const events = { onPointerEnter: show, onPointerLeave: hide, onFocus: show, onBlur: hide, "aria-describedby": tipId };
  return fact.href ? (
    <Link href={fact.href} className={cell} {...events}>
      {body}
    </Link>
  ) : (
    // Tooltip cells without a link still take focus, so keyboard users get the context too.
    <div tabIndex={0} className={cell} {...events}>
      {body}
    </div>
  );
}

// Scoreboard-style fact grid: hairline rules, label over value. Only filled cells show: the
// column count follows the number of facts (4 facts make a 2 x 2 board) and the last cell
// stretches over any space left in its row, so no blank box ever closes a row.
const SM_COLS = { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" } as const;
const SM_SPAN = { 1: "sm:col-span-1", 2: "sm:col-span-2", 3: "sm:col-span-3" } as const;

export function FactSheet({ facts }: { facts: Fact[] }) {
  const n = facts.length;
  const cols = (n <= 3 ? Math.max(1, n) : n === 4 ? 2 : 3) as 1 | 2 | 3;
  const lastSm = (cols - ((n - 1) % cols)) as 1 | 2 | 3;
  const lastPhoneWide = n % 2 === 1; // phones: 2 columns, an odd last cell takes the row
  return (
    <dl className={cn("grid grid-cols-2 gap-px border border-hi/10 bg-hi/10", SM_COLS[cols])}>
      {facts.map((fact, i) => {
        const last = i === n - 1;
        return (
          <div key={fact.label} className={cn("relative flex flex-col bg-page [&>dd]:flex-1", last && lastPhoneWide && "col-span-2", last && SM_SPAN[lastSm])}>
            <dt className="sr-only">{fact.label}</dt>
            <dd className="relative flex flex-col [&>*]:flex-1">
              <Cell fact={fact} index={i} />
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

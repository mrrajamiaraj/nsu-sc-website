"use client";

import type { ReactNode } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowUpRight, Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { QrPopover } from "@/components/contact/interaction/QrPopover";
import { useCopy } from "@/components/contact/interaction/hooks";
import { telHref } from "@/lib/utils";

const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("North South University, Bashundhara, Dhaka")}`;

// "Copied ✓": the label morphs and the tick draws itself in.
function CopyValue({ text, children, label }: { text: string; children: ReactNode; label: string }) {
  const { copied, failed, copy } = useCopy();
  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={() => copy(text)}
        aria-label={`${label}: ${text}. Copy`}
        className="tap-44 relative text-left text-[15px] font-medium text-[#f5f1e8] transition-colors group-hover/row:text-[#3fcfca]"
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="inline-flex items-center gap-1.5 text-[#3fcfca]"
            >
              Copied
              <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <motion.path d="M5 12.5l4.5 4.5L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }} />
              </svg>
            </motion.span>
          ) : (
            <motion.span key="value" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }} className="break-all">
              {children}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span role="status" className="text-[12px] text-[#f5f1e8]/50">
        {copied ? "Copied to clipboard" : failed ? "Copying was blocked. Select the text instead." : "Click to copy"}
      </span>
    </span>
  );
}

function Row({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    // Only <dt> and <dd> inside the row (valid in a <dl>): the icon sits in the <dt>, and the
    // hairline that draws under the row on hover is the row's ::after.
    <div className="group/row relative min-w-0 border-t border-white/10 py-4 pl-9 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#3fcfca]/60 after:transition-transform after:duration-300 after:content-[''] group-hover/row:after:scale-x-100">
      <dt className="text-[13px] font-medium text-[#f5f1e8]/60">
        <Icon aria-hidden className="absolute left-0 top-[18px] h-5 w-5 text-[#3fcfca] transition-transform duration-150 group-hover/row:translate-x-1 group-focus-within/row:translate-x-1" />
        {label}
      </dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

export function DirectLines({ email, phone, hours, address }: { email: string; phone: string; hours: string; address: string }) {
  const fullAddress = `North South University, ${address}`;
  return (
    <dl>
      <Row icon={Mail} label="Email">
        <CopyValue text={email} label="Email">
          {email}
        </CopyValue>
        <a
          href={`mailto:${email}`}
          className="mt-2 flex min-h-[36px] w-fit items-center gap-1 text-[14px] font-semibold text-[#3fcfca] underline-offset-4 hover:underline"
        >
          Open mail app
          <ArrowUpRight aria-hidden className="h-4 w-4" />
        </a>
      </Row>
      <Row icon={Phone} label="University switchboard">
        <QrPopover value={telHref(phone)} label="Scan to call from your phone">
          <a href={telHref(phone)} className="text-[15px] font-medium text-[#f5f1e8] transition-colors group-hover/row:text-[#3fcfca]">
            {phone}
          </a>
        </QrPopover>
        <p className="mt-1 text-[13px] leading-snug text-[#f5f1e8]/60">North South University&rsquo;s main line, not a direct club number.</p>
      </Row>
      <Row icon={Clock} label="Campus hours">
        <p className="text-[15px] font-medium text-[#f5f1e8]">{hours}</p>
        <p className="mt-1 text-[13px] leading-snug text-[#f5f1e8]/60">The university&rsquo;s campus hours, not club office hours.</p>
      </Row>
      <Row icon={MapPin} label="North South University campus">
        <CopyValue text={fullAddress} label="Address">
          {address}
        </CopyValue>
        <a
          href={DIRECTIONS}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex min-h-[36px] w-fit items-center gap-1 text-[14px] font-semibold text-[#3fcfca] underline-offset-4 hover:underline"
        >
          Get directions
          <ArrowUpRight aria-hidden className="h-4 w-4" />
          <span className="sr-only">(opens Google Maps)</span>
        </a>
      </Row>
    </dl>
  );
}

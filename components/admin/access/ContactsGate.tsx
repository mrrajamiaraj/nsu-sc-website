"use client";

import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { useCan } from "@/components/admin/AccessProvider";

/**
 * Wraps the private contact fields (email, phone, WhatsApp, "show publicly") in the person
 * forms. Without Contact details / view they're left out (and the form says so); with view
 * only they're read-only. The server saves contacts only for admins with Contact details / edit
 * (lib/contacts.ts) and the database refuses everyone else anyway.
 */
export function ContactsGate({ children }: { children: ReactNode }) {
  const view = useCan("view", "contacts");
  const edit = useCan("edit", "contacts");
  if (!view) {
    return (
      <>
        <input type="hidden" name="contactsHidden" value="1" />
        <p className="flex items-center gap-2 rounded-[10px] border border-hi/10 px-3 py-2.5 text-[13px] text-ink/60">
          <Lock aria-hidden className="h-3.5 w-3.5 shrink-0" />
          Phone numbers and emails aren&apos;t part of your access, so they&apos;re hidden and left as they are.
        </p>
      </>
    );
  }
  return (
    <fieldset disabled={!edit} className="contents">
      {children}
      {!edit && <p className="text-[12px] text-ink/50">View only: changing contact details isn&apos;t part of your access.</p>}
    </fieldset>
  );
}

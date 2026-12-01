"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Card } from "@/components/admin/ui/Backstage";
import { SaveBar } from "@/components/admin/ui/Editor";
import { relayTerm } from "@/lib/alumni-relay";
import type { AlumniClassYear } from "@/lib/types";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

export function ClassYearForm({ classYear, action }: { classYear?: AlumniClassYear; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const [label, setLabel] = useState(classYear?.label ?? "");
  const term = relayTerm(label);

  return (
    <form action={formAction} className="max-w-2xl">
      <Card number="01" label="The panel's years" frame>
        <FormField label="Label" htmlFor="label" hint="The term the panel served, first year then last, e.g. 2022-2025.">
          <Input id="label" name="label" required defaultValue={classYear?.label} placeholder="e.g. 2022-2025" onChange={(e) => setLabel(e.target.value)} />
        </FormField>
        {label.trim() && (
          <p className={term ? "mt-3 font-mono text-[12px] text-ink/60" : "mt-3 text-[13px] text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]"}>
            {term
              ? `Shown on the Alumni page as “Panel ${term.label}”.`
              : "The Alumni page can’t read this as a term, so the panel would be skipped. Use two years, e.g. 2022-2025."}
          </p>
        )}
      </Card>
      <SaveBar
        status={classYear ? "live" : "draft"}
        statusLabel={classYear ? "Saved" : "New"}
        cancelHref="/admin/dashboard/alumni/class-years"
        submitLabel={classYear ? "Save changes" : "Add class year"}
        error={state?.error}
      />
    </form>
  );
}

"use client";

import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Card } from "@/components/admin/ui/Backstage";
import { SaveBar } from "@/components/admin/ui/Editor";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

export function PanelForm({ action }: { action: FormAction }) {
  const [state, formAction] = useFormState(action, {});

  return (
    <form action={formAction} className="max-w-2xl">
      <Card number="01" label="The panel" frame>
        <FormField label="Name" htmlFor="name" hint="The term it serves, e.g. Panel 2026-27. It stays hidden until you make it active.">
          <Input id="name" name="name" required placeholder="e.g. Panel 2026-27" />
        </FormField>
        <div className="mt-5">
          <FormField label="Term ends on" htmlFor="termEndsOn" hint="Optional. New admins' access ends on this day by default once this panel is active.">
            <Input id="termEndsOn" name="termEndsOn" type="date" className="max-w-[220px]" />
          </FormField>
        </div>
      </Card>
      <SaveBar status="draft" statusLabel="New" cancelHref="/admin/dashboard/members/panels" submitLabel="Add panel" error={state?.error} />
    </form>
  );
}

"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import { DirectLines } from "@/components/contact/DirectLines";

type FormAction = (prevState: { error?: string; success?: boolean } | undefined, formData: FormData) => Promise<{ error?: string; success?: boolean }>;

// The Contact page's "Direct line" block. The email is also the footer's and the alumni
// update form's address; the phone and hours are the university's, as the page says.
export function ContactContentForm({ address, phone, email, hours, action }: { address: string; phone: string; email: string; hours: string; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const [v, setV] = useState({ address, phone, email, hours });
  const set = (key: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV((old) => ({ ...old, [key]: e.target.value }));

  return (
    <form action={formAction}>
      <EditorGrid
        live={
          <div className="rounded-[12px] border border-hi/10 px-4 py-2">
            <DirectLines email={v.email || "club@example.org"} phone={v.phone || "+880"} hours={v.hours || "Hours"} address={v.address || "Address"} />
          </div>
        }
      >
        <Card number="01" label="Email" frame>
          <FormField label="Club email" htmlFor="email" hint="Shown on the Contact page and in the footer, and where the alumni update form sends to.">
            <Input id="email" name="email" type="email" required defaultValue={email} onChange={set("email")} />
          </FormField>
        </Card>
        <Card number="02" label="The university" frame>
          <div className="space-y-5">
            <FormField label="Switchboard" htmlFor="phone" hint="The page says it's North South University's main line, not a club number.">
              <Input id="phone" name="phone" required defaultValue={phone} onChange={set("phone")} />
            </FormField>
            <FormField label="Campus hours" htmlFor="hours" hint="One range for every day, e.g. 8:00 AM to 9:00 PM.">
              <Input id="hours" name="hours" required defaultValue={hours} onChange={set("hours")} />
            </FormField>
            <FormField label="Campus address" htmlFor="address" hint="Printed after “North South University,”. “Get directions” always opens the campus on Google Maps.">
              <Input id="address" name="address" required defaultValue={address} onChange={set("address")} />
            </FormField>
          </div>
        </Card>
      </EditorGrid>
      <SaveBar
        status={state?.success ? "published" : "live"}
        statusLabel={state?.success ? "Saved" : "On the Contact page"}
        cancelHref="/admin/dashboard"
        submitLabel="Save changes"
        error={state?.error}
      />
    </form>
  );
}

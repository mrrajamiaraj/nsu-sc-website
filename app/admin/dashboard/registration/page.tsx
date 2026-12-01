import { createClient } from "@/lib/supabase/server";
import { mapRegistrationRow } from "@/lib/mappers";
import { MetaLine, PageHeader, ago } from "@/components/admin/ui/Backstage";
import { RegistrationForm } from "@/components/admin/RegistrationForm";
import { updateRegistrationSettings } from "./actions";

// "The sign-up desk": one switch, the form link and the next intake. The Join panel on the
// Events, About, Contact and Trophy room pages all read from here.
export default async function AdminRegistrationPage() {
  const supabase = await createClient();
  const { data: row } = await supabase.from("registration_settings").select("*").eq("id", 1).single();
  const settings = mapRegistrationRow(row);
  const updated = ago((row as { updated_at?: string } | null)?.updated_at);

  return (
    <div className="space-y-6">
      <div>
        <PageHeader
          eyebrow="Backstage / Site / Registration"
          title="The"
          outline="Sign-up desk"
          subline="Controls the Join panel on the Events, About, Contact and Trophy room pages."
        />
        <MetaLine className="mt-3" items={[updated && `Updated ${updated}`]} />
      </div>
      <RegistrationForm settings={settings} action={updateRegistrationSettings} />
    </div>
  );
}

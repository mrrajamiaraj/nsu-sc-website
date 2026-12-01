import { ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminButton, PageHeader } from "@/components/admin/ui/Backstage";
import { ContactContentForm } from "@/components/admin/contact/ContactContentForm";
import { updateContactContent } from "./actions";

// "The direct line": the club email and the university's switchboard, hours and address.
export default async function AdminContactPage() {
  const supabase = await createClient();
  const { data: rows } = await supabase.from("site_content").select("page_key, content").in("page_key", ["contact_address", "contact_phone", "contact_email", "contact_hours"]);
  const get = (key: string) => rows?.find((row) => row.page_key === key)?.content ?? "";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Backstage / Site / Contact"
        title="The direct"
        outline="Line"
        subline="How people reach the club. The rest of the Contact page (the form, FAQ and panel faces) is built from the panel and the club's records."
        actions={
          <AdminButton href="/contact" variant="secondary" icon={ExternalLink}>
            View Contact
          </AdminButton>
        }
      />
      <ContactContentForm address={get("contact_address")} phone={get("contact_phone")} email={get("contact_email")} hours={get("contact_hours")} action={updateContactContent} />
    </div>
  );
}

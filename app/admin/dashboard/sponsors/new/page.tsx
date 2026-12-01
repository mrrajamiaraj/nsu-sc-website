import { PageHeader } from "@/components/admin/ui/Backstage";
import { SponsorForm } from "@/components/admin/sponsors/SponsorForm";
import { createSponsor } from "../actions";

export default function NewSponsorPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Backstage / Partners / Sponsors / New" title="New" outline="Sponsor" />
      <SponsorForm action={createSponsor} />
    </div>
  );
}

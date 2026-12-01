import { PageHeader } from "@/components/admin/ui/Backstage";
import { ClassYearForm } from "@/components/admin/alumni/ClassYearForm";
import { createClassYear } from "../../actions";

export default function NewClassYearPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Backstage / People / Alumni / Class years / New" title="New" outline="Class year" subline="A past panel's term. Add the people on it afterwards." />
      <ClassYearForm action={createClassYear} />
    </div>
  );
}

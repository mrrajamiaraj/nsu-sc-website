import { PageHeader } from "@/components/admin/ui/Backstage";
import { PanelForm } from "@/components/admin/members/PanelForm";
import { createPanel } from "../../actions";

export default function NewPanelPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Backstage / People / Panels / New" title="New" outline="Panel" />
      <PanelForm action={createPanel} />
    </div>
  );
}

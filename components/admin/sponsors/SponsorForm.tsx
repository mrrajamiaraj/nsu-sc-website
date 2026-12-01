"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Select } from "@/components/admin/Select";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import type { Sponsor } from "@/lib/types";

type FormAction = (prevState: { error?: string } | undefined, formData: FormData) => Promise<{ error?: string }>;

// The plate as the public partner wall shows it: an off-white plate with the logo, or the name
// set in type when there's no logo yet.
function Plate({ name, logo, category }: { name: string; logo: string | null; category: string }) {
  return (
    <div>
      <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-[10px] border border-black/5 bg-[#f4f1ea] shadow-[inset_0_-2px_0_rgb(0_0_0/0.06)]">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob preview or stored logo
          <img src={logo} alt="" className="max-h-[70%] max-w-[78%] object-contain" />
        ) : (
          <span className="px-4 text-center font-display text-2xl font-extrabold uppercase leading-none text-[#0b1a18]">{name || "Sponsor name"}</span>
        )}
      </div>
      <p className="mt-3 text-[15px] font-semibold text-hi">{name || "Sponsor name"}</p>
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55">{category === "Media" ? "Media partner" : "Corporate partner"}</p>
    </div>
  );
}

export function SponsorForm({ sponsor, action }: { sponsor?: Sponsor; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});
  const [name, setName] = useState(sponsor?.name ?? "");
  const [category, setCategory] = useState<string>(sponsor?.category ?? "Corporate");
  const [logo, setLogo] = useState<string | null>(sponsor?.logo ?? null);

  return (
    <form action={formAction}>
      <EditorGrid live={<Plate name={name} logo={logo} category={category} />}>
        <Card number="01" label="Details" frame>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Name" htmlFor="name" hint="As it appears under the plate.">
              <Input id="name" name="name" required defaultValue={sponsor?.name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <FormField label="Category" htmlFor="category" hint="Which row of the partner wall.">
              <Select id="category" name="category" defaultValue={sponsor?.category ?? "Corporate"} onChange={(e) => setCategory(e.target.value)}>
                <option value="Corporate">Corporate Partner</option>
                <option value="Media">Media Partner</option>
              </Select>
            </FormField>
          </div>
        </Card>
        <Card number="02" label="Logo" frame>
          <ImageUploader name="logo" label="Logo" existingUrl={sponsor?.logo} aspectRatio={1} onPreview={setLogo} />
        </Card>
      </EditorGrid>
      <SaveBar
        status={sponsor ? "live" : "draft"}
        statusLabel={sponsor ? "On the site" : "New"}
        cancelHref="/admin/dashboard/sponsors"
        submitLabel={sponsor ? "Save changes" : "Add sponsor"}
        error={state?.error}
      />
    </form>
  );
}

export { Plate as SponsorPlate };

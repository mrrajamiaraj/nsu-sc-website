"use client";

import { useFormState } from "react-dom";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SubmitButton } from "@/components/admin/SubmitButton";

type FormAction = (prevState: { error?: string; success?: boolean } | undefined, formData: FormData) => Promise<{ error?: string; success?: boolean }>;

export function AboutHistoryForm({ defaultValue, action }: { defaultValue: string; action: FormAction }) {
  const [state, formAction] = useFormState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      <RichTextEditor name="history" defaultValue={defaultValue} />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton doneLabel="Saved">Save history</SubmitButton>
        {state?.error && (
          <p role="alert" className="text-[13px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}

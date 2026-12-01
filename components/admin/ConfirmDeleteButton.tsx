"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Modal } from "./Modal";
import { SubmitButton } from "./SubmitButton";
import { announceDelete } from "./control/UndoToast";
import { buttonClass } from "./ui/Backstage";

export function ConfirmDeleteButton({
  action,
  itemLabel,
}: {
  action: () => Promise<void>;
  itemLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#F87171]/35 text-[#F87171] transition-[background-color,transform] hover:bg-[#F87171]/10 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F87171]"
        aria-label={`Delete ${itemLabel}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Delete?">
        <p className="text-[14px] leading-relaxed text-ink/75">
          Delete <span className="font-semibold text-hi">{itemLabel}</span>? You can undo it for 10 seconds, or restore it from the Bench for 30 days.
        </p>
        <form
          action={async () => {
            await action();
            setOpen(false);
            announceDelete(itemLabel);
          }}
          className="mt-6 flex justify-end gap-3"
        >
          <button type="button" onClick={() => setOpen(false)} className={buttonClass("secondary")}>
            Cancel
          </button>
          <SubmitButton variant="danger" pendingLabel="Deleting…" doneLabel="Deleted">
            Delete
          </SubmitButton>
        </form>
      </Modal>
    </>
  );
}

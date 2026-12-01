"use client";

import s from "@/components/admin/ui/backstage.module.css";

// A physical switch, like the site's theme toggle: off sits in a pressed socket, on is a raised
// glossy knob with a teal LED.
export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className={s.switch}>
      {label && <span className="sr-only">{label}</span>}
      <span aria-hidden className={s.knob}>
        <span className={s.led} />
      </span>
    </button>
  );
}

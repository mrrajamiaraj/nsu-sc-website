"use client";

import { useEffect } from "react";

/**
 * React 19 empties a form once its action finishes, also when the answer is "fix this field".
 * The admin's forms keep what was typed: this refuses the reset. A form that should start empty
 * again calls clearForm().
 */
export function KeepFormValues() {
  useEffect(() => {
    const onReset = (e: Event) => {
      const form = e.target as HTMLFormElement;
      if (form.dataset.clearing) delete form.dataset.clearing;
      else e.preventDefault();
    };
    document.addEventListener("reset", onReset, true);
    return () => document.removeEventListener("reset", onReset, true);
  }, []);
  return null;
}

export function clearForm(form: HTMLFormElement | null) {
  if (!form) return;
  form.dataset.clearing = "1";
  form.reset();
}

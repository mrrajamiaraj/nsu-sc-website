"use client";

import { useEffect } from "react";

const EVERY_MS = 5 * 60_000;

/**
 * Tells the server the admin is still working. The 60-minute sign-out counts requests, and
 * someone writing a story or filling in a long form makes none until they save.
 */
export function ActivityPing() {
  useEffect(() => {
    let last = Date.now(); // opening the page was a request
    const active = () => {
      if (Date.now() - last < EVERY_MS) return;
      last = Date.now();
      void fetch("/api/admin/session", { method: "POST" }).catch(() => undefined);
    };
    window.addEventListener("keydown", active, { passive: true });
    window.addEventListener("pointerdown", active, { passive: true });
    return () => {
      window.removeEventListener("keydown", active);
      window.removeEventListener("pointerdown", active);
    };
  }, []);
  return null;
}

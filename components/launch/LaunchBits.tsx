"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { LAUNCH_IN_KEY, LAUNCH_WATCH_KEY } from "@/lib/launch/handoff";
import { PREVIEW_HINT_COOKIE } from "@/lib/launch/preview";

const PreviewBar = dynamic(() => import("@/components/launch/PreviewBar").then((m) => m.PreviewBar), { ssr: false });

const WATCH_MS = 30 * 60_000;
const EVERY_MS = 6_000;

/**
 * Launch Night's small part on the public pages; for an ordinary visitor it does nothing.
 * - A tab that came from the countdown watches for half an hour, so a reset on stage brings it
 *   back to the countdown.
 * - An admin looking at the site behind the countdown gets the preview bar.
 */
export function LaunchBits() {
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (document.cookie.includes(`${PREVIEW_HINT_COOKIE}=1`)) setPreview(true);
    let since = 0;
    try {
      sessionStorage.removeItem(LAUNCH_IN_KEY);
      since = Number(sessionStorage.getItem(LAUNCH_WATCH_KEY) ?? 0);
    } catch {
      return; // Storage blocked: no launch note in this tab either.
    }
    if (!since) return;
    sessionStorage.removeItem("nsusc-launch-tries");
    const opened = window.setTimeout(() => delete document.documentElement.dataset.launchIn, 1300);
    const timer = window.setInterval(async () => {
      if (Date.now() - since > WATCH_MS) {
        window.clearInterval(timer);
        sessionStorage.removeItem(LAUNCH_WATCH_KEY);
        return;
      }
      if (document.hidden || document.cookie.includes(`${PREVIEW_HINT_COOKIE}=1`)) return;
      const state = await fetch("/api/launch/state", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      if (state && state.mode !== "live" && state.mode !== "launching") window.location.replace("/");
    }, EVERY_MS);
    return () => {
      window.clearTimeout(opened);
      window.clearInterval(timer);
    };
  }, []);

  return preview ? <PreviewBar /> : null;
}

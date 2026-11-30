"use client";

import { useEffect, useRef } from "react";

// Cloudflare Turnstile (the "I'm human" check) for the admin login and forgot-password forms.
// Renders only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. The token goes in a hidden
// "captchaToken" field; the server passes it to Supabase Auth, which checks it with the secret
// key set in Supabase > Authentication > Attack Protection. A token works once, so the widget
// is reset whenever `resetKey` changes (after every answer from the server).

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<void> | null = null;
function loadScript() {
  if (window.turnstile) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const el = document.createElement("script");
    el.src = SCRIPT;
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => {
      loading = null;
      reject(new Error("Turnstile didn't load"));
    };
    document.head.appendChild(el);
  });
  return loading;
}

export function Turnstile({ resetKey }: { resetKey?: unknown }) {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const widget = useRef<string | null>(null);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let gone = false;
    loadScript()
      .then(() => {
        if (gone || !box.current || !window.turnstile) return;
        widget.current = window.turnstile.render(box.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "dark",
          action: "admin-login",
          callback: (token: string) => input.current && (input.current.value = token),
          "expired-callback": () => input.current && (input.current.value = ""),
          "error-callback": () => input.current && (input.current.value = ""),
        });
      })
      .catch(() => {});
    return () => {
      gone = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, []);

  useEffect(() => {
    if (!widget.current || !window.turnstile) return;
    if (input.current) input.current.value = "";
    window.turnstile.reset(widget.current);
  }, [resetKey]);

  if (!TURNSTILE_SITE_KEY) return null;
  return (
    <div>
      <div ref={box} className="min-h-[65px]" />
      <input ref={input} type="hidden" name="captchaToken" defaultValue="" />
    </div>
  );
}

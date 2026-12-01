"use client";

import { useEffect, useState } from "react";

/**
 * Where an admin invitation link lands. Supabase puts the new session in the URL fragment; it's
 * handed to the server (HttpOnly cookies), removed from the address bar, and the new admin goes
 * on to choose a password. After that: sign in, then set up the authenticator app.
 */
export default function WelcomePage() {
  const [state, setState] = useState<"working" | "failed">("working");

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    window.history.replaceState(null, "", window.location.pathname);
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");
    if (!access_token || !refresh_token) {
      setState("failed");
      return;
    }
    fetch("/api/admin/welcome", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ access_token, refresh_token }) })
      .then((r) => (r.ok ? window.location.assign("/admin/reset-password") : setState("failed")))
      .catch(() => setState("failed"));
  }, []);

  return (
    <main className="flex min-h-screen min-h-dvh items-center justify-center bg-page px-4 text-ink">
      <div className="w-full max-w-[420px] rounded-2xl border border-hi/10 bg-surface/90 p-8 text-center">
        <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-hi">Welcome to the Control Room</h1>
        {state === "working" ? (
          <p className="mt-3 text-sm text-ink/65">Setting up your account…</p>
        ) : (
          <p role="alert" className="mt-3 text-sm text-[#ffb3a9]">
            This invitation link has expired or was already used. Ask a super admin to send a new one.
          </p>
        )}
      </div>
    </main>
  );
}

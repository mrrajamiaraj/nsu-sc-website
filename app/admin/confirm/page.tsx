"use client";

import { useEffect, useState } from "react";

/**
 * Where an access applicant's confirmation link lands. Our own email carries ?token_hash=…;
 * Supabase's mailer puts the new session in the URL fragment. Either way the server stores the
 * session (HttpOnly cookies) and says where to go: the waiting room, or choosing a password when
 * the request was sent from another browser.
 */
export default function ConfirmPage() {
  const [state, setState] = useState<"working" | "failed">("working");

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.slice(1));
    window.history.replaceState(null, "", window.location.pathname);
    const tokenHash = query.get("token_hash");
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    const request = tokenHash
      ? fetch("/api/admin/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token_hash: tokenHash }) })
      : access_token && refresh_token
        ? fetch("/api/admin/welcome", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ access_token, refresh_token }) })
        : null;
    if (!request) {
      setState("failed");
      return;
    }
    request
      .then(async (r) => {
        if (!r.ok) return setState("failed");
        const { next } = (await r.json()) as { next?: string };
        window.location.assign(next === "/admin/reset-password" ? next : "/admin/waiting");
      })
      .catch(() => setState("failed"));
  }, []);

  return (
    <main className="flex min-h-screen min-h-dvh items-center justify-center bg-page px-4 text-ink">
      <div className="w-full max-w-[420px] rounded-2xl border border-hi/10 bg-surface/90 p-8 text-center">
        <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-hi">Confirming your email</h1>
        {state === "working" ? (
          <p className="mt-3 text-sm text-ink/65">One moment…</p>
        ) : (
          <>
            <p role="alert" className="mt-3 text-sm text-[#ffb3a9]">
              This link has expired or was already used. If you already confirmed, just sign in.
            </p>
            <a href="/admin/login" className="mt-5 inline-flex min-h-[44px] items-center rounded-xl border border-hi/15 px-5 text-sm font-semibold text-hi hover:bg-hi/5">
              Go to sign in
            </a>
          </>
        )}
      </div>
    </main>
  );
}

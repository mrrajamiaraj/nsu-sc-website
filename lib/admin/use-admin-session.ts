"use client";

import { useEffect, useState } from "react";

const HINT = /(?:^|;\s*)nsusc_admin=1(?:;|$)/;
let pending: Promise<boolean> | null = null;

// One check per page load, shared by the header, footer and toolbar. Visitors without the
// hint cookie (everyone but admins) make no request.
function check(): Promise<boolean> {
  if (!HINT.test(document.cookie)) return Promise.resolve(false);
  pending ??= fetch("/api/admin/session", { cache: "no-store", credentials: "same-origin" })
    .then((res) => (res.ok ? res.json() : { admin: false }))
    .then(({ admin }: { admin?: boolean }) => {
      // Signed out or not an admin: drop the hint so later pages skip the request.
      if (!admin) document.cookie = "nsusc_admin=; Max-Age=0; path=/; SameSite=Lax";
      return Boolean(admin);
    })
    .catch(() => false);
  return pending;
}

/** True once the browser has confirmed an admin session; false for everyone else (and until then). */
export function useAdminSession(): boolean {
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    let alive = true;
    check().then((value) => alive && setAdmin(value));
    return () => {
      alive = false;
    };
  }, []);
  return admin;
}

/** The dashboard section that edits what's on this public page. */
export function editHrefFor(pathname: string): string {
  const section = pathname.split("/")[1] ?? "";
  const sections: Record<string, string> = {
    events: "events",
    teams: "teams",
    achievements: "achievements",
    about: "about",
    alumni: "alumni",
    members: "members",
    blog: "blog",
    contact: "contact",
  };
  // The homepage's content lives on the dashboard's front page.
  return sections[section] ? `/admin/dashboard/${sections[section]}` : "/admin/dashboard";
}

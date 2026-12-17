import { redirect } from "next/navigation";
import { ShieldOff } from "lucide-react";
import { getAdminSession } from "@/lib/admin/session";
import { logoutAction } from "@/lib/auth-actions";
import { launchNow } from "@/lib/launch/server";
import { AdminShell } from "@/components/admin/AdminShell";
import type { ReactNode } from "react";

const dhaka = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "long", year: "numeric" });

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  // One check for the whole request; the page and its actions reuse it (lib/admin/session.ts).
  const { supabase, user, gate, access, inactive, expiresAt } = await getAdminSession();

  // Defense in depth — middleware already sends signed-out visitors to the login page.
  if (!user) {
    redirect("/admin/login");
  }

  // An admin who hasn't done the authenticator-app step this session.
  if (gate === "needs-mfa") redirect("/admin/mfa");

  if (gate !== "ok") {
    // Someone who asked for access: their own request is all they can see.
    if (!inactive) {
      const { data: request } = await supabase.from("admin_requests").select("id").eq("user_id", user.id).limit(1).maybeSingle();
      if (request) redirect("/admin/waiting");
    }
    const why =
      inactive === "expired"
        ? `Your admin access ended${expiresAt ? ` on ${dhaka(expiresAt)}` : ""}. Ask the Super Admin if you still need it.`
        : inactive === "deactivated"
          ? "Your admin access is paused. Ask the Super Admin if you think this is a mistake."
          : "This account isn't on the club's admin list. Request access, or ask the Super Admin to invite you.";
    return (
      <main className="flex min-h-screen min-h-dvh items-center justify-center bg-page px-4 text-ink">
        <div className="w-full max-w-[400px] rounded-2xl border border-hi/10 bg-surface/90 p-8 text-center">
          <ShieldOff aria-hidden className="mx-auto h-8 w-8 text-[#ff9b8f]" />
          <h1 className="mt-4 text-xl font-semibold">You don&apos;t have admin access.</h1>
          <p className="mt-2 text-[14px] text-ink/60">{why}</p>
          {!inactive && (
            <a href="/admin/request-access" className="mt-6 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#3fcfca] px-5 text-[15px] font-semibold text-[#002e2c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page">
              Request access
            </a>
          )}
          <form action={logoutAction} className="mt-3">
            <button type="submit" className="min-h-[44px] w-full rounded-xl border border-hi/15 px-5 text-[15px] font-semibold hover:bg-hi/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              Log out
            </button>
          </form>
        </div>
      </main>
    );
  }

  // Requests waiting for a decision: a badge on the rail (Super Admins only see requests).
  // And the launch, for the light on Launch Control.
  let pendingRequests = 0;
  let launch: Awaited<ReturnType<typeof launchNow>> = null;
  if (access?.superAdmin) {
    const [{ count }, now] = await Promise.all([
      supabase.from("admin_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
      launchNow(),
    ]);
    pendingRequests = count ?? 0;
    launch = now;
  }

  return (
    <AdminShell email={user.email} access={access} pendingRequests={pendingRequests} launch={launch}>
      {children}
    </AdminShell>
  );
}

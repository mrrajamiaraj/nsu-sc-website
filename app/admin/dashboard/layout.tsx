import { redirect } from "next/navigation";
import { ShieldOff } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { adminGate, adminProfile } from "@/lib/admin/guard";
import { logoutAction } from "@/lib/auth-actions";
import { AdminShell } from "@/components/admin/AdminShell";
import type { ReactNode } from "react";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Defense in depth — middleware already sends signed-out visitors to the login page.
  if (!user) {
    redirect("/admin/login");
  }

  const gate = await adminGate(supabase);
  // An admin who hasn't done the authenticator-app step this session.
  if (gate === "needs-mfa") redirect("/admin/mfa");

  // Signed in, but not on the admin list.
  if (gate !== "ok") {
    return (
      <main className="flex min-h-screen min-h-dvh items-center justify-center bg-page px-4 text-ink">
        <div className="w-full max-w-[400px] rounded-2xl border border-hi/10 bg-surface/90 p-8 text-center">
          <ShieldOff aria-hidden className="mx-auto h-8 w-8 text-[#ff9b8f]" />
          <h1 className="mt-4 text-xl font-semibold">You don&apos;t have admin access.</h1>
          <p className="mt-2 text-[14px] text-ink/60">
            This account isn&apos;t on the club&apos;s admin list. Ask a current admin to add you.
          </p>
          <form action={logoutAction} className="mt-6">
            <button type="submit" className="min-h-[44px] w-full rounded-xl border border-hi/15 px-5 text-[15px] font-semibold hover:bg-hi/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              Log out
            </button>
          </form>
        </div>
      </main>
    );
  }

  const profile = await adminProfile(supabase);
  return (
    <AdminShell email={user.email ?? ""} role={profile?.role ?? null}>
      {children}
    </AdminShell>
  );
}

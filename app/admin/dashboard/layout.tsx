import { redirect } from "next/navigation";
import { ShieldOff } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin/access";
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

  // Signed in, but not on the admin list.
  if (!(await isAdmin(supabase))) {
    return (
      <main className="flex min-h-screen min-h-dvh items-center justify-center bg-[#0b2524] px-4 text-[#f5f1e8]">
        <div className="w-full max-w-[400px] rounded-2xl border border-white/10 bg-[#0d2120]/90 p-8 text-center">
          <ShieldOff aria-hidden className="mx-auto h-8 w-8 text-[#ff9b8f]" />
          <h1 className="mt-4 text-xl font-semibold">You don&apos;t have admin access.</h1>
          <p className="mt-2 text-[14px] text-[#f5f1e8]/60">
            This account isn&apos;t on the club&apos;s admin list. Ask a current admin to add you.
          </p>
          <form action={logoutAction} className="mt-6">
            <button type="submit" className="min-h-[44px] w-full rounded-xl border border-white/15 px-5 text-[15px] font-semibold hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca]">
              Log out
            </button>
          </form>
        </div>
      </main>
    );
  }

  return <AdminShell email={user.email ?? ""}>{children}</AdminShell>;
}

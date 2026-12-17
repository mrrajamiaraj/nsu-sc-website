import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { adminGate } from "@/lib/admin/guard";
import { safeNext } from "@/lib/admin/access";
import { MfaForm } from "./MfaForm";

export const dynamic = "force-dynamic";

// The second sign-in step for admins: a 6-digit code from an authenticator app (Google
// Authenticator, Microsoft Authenticator, 1Password, ...). The first time, the admin scans a QR
// code to set it up. Admin pages and actions need this step (aal2): lib/admin/guard.ts.
export default async function MfaPage(props: { searchParams: Promise<{ next?: string }> }) {
  const searchParams = await props.searchParams;
  const supabase = await createClient();
  const gate = await adminGate(supabase);
  const next = safeNext(searchParams.next) ?? "/admin/dashboard";
  if (gate === "signed-out") redirect("/admin/login");
  if (gate === "not-admin" || gate === "ok") redirect(next);

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const enrolled = Boolean(factors?.totp?.length);

  return (
    <main className="flex min-h-screen min-h-dvh items-center justify-center bg-page px-4 text-ink">
      <div className="w-full max-w-[420px] rounded-2xl border border-hi/10 bg-surface/90 p-8">
        <h1 className="text-xl font-semibold text-hi">{enrolled ? "Enter your code" : "Set up two-step sign-in"}</h1>
        <p className="mt-2 text-[14px] text-ink/65">
          {enrolled
            ? "Open your authenticator app and enter the 6-digit code for NSUSC."
            : "Admin accounts need a code from an authenticator app as well as the password. Set it up once; it takes a minute."}
        </p>
        <MfaForm enrolled={enrolled} next={next} />
      </div>
    </main>
  );
}

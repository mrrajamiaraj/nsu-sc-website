import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FloodlightPage } from "@/components/auth/floodlight/Scenery";
import { ResetForm } from "@/components/auth/floodlight/PasswordForms";
import { getAdminSession } from "@/lib/admin/session";
import { getSiteContent } from "@/lib/data/site-content";
import { updatePasswordAction } from "./actions";

export const metadata: Metadata = { title: "Choose a password" };

export default async function ResetPasswordPage() {
  // Supabase only changes the password of an account with an authenticator app after its code, so
  // ask for that first. (Someone new has no app yet and goes straight to the form.)
  const { supabase, gate } = await getAdminSession();
  if (gate === "needs-mfa") {
    const { data: factors } = await supabase.auth.mfa.listFactors();
    if (factors?.totp?.length) redirect("/admin/mfa?next=/admin/reset-password");
  }
  const logoUrl = await getSiteContent("site_logo");
  return (
    <FloodlightPage title="Choose a password" subline="For your NSU SC admin account. You'll sign in with it next." logoUrl={logoUrl}>
      <ResetForm action={updatePasswordAction} />
    </FloodlightPage>
  );
}

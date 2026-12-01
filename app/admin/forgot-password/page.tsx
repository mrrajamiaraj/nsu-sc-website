import type { Metadata } from "next";
import { FloodlightPage } from "@/components/auth/floodlight/Scenery";
import { ForgotForm } from "@/components/auth/floodlight/PasswordForms";
import { getSiteContent } from "@/lib/data/site-content";
import { requestPasswordResetAction } from "./actions";

export const metadata: Metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage() {
  const logoUrl = await getSiteContent("site_logo");
  return (
    <FloodlightPage title="Forgot password" subline="Enter your admin email. If it has an account, we'll send a link to choose a new password." logoUrl={logoUrl}>
      <ForgotForm action={requestPasswordResetAction} />
    </FloodlightPage>
  );
}

import type { Metadata } from "next";
import { FloodlightPage } from "@/components/auth/floodlight/Scenery";
import { ResetForm } from "@/components/auth/floodlight/PasswordForms";
import { getSiteContent } from "@/lib/data/site-content";
import { updatePasswordAction } from "./actions";

export const metadata: Metadata = { title: "Choose a password" };

export default async function ResetPasswordPage() {
  const logoUrl = await getSiteContent("site_logo");
  return (
    <FloodlightPage title="Choose a password" subline="For your NSU SC admin account. You'll sign in with it next." logoUrl={logoUrl}>
      <ResetForm action={updatePasswordAction} />
    </FloodlightPage>
  );
}

"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/constants";
import { forgotPasswordSchema } from "@/lib/validation/auth";

export async function requestPasswordResetAction(
  _prevState: { message?: string; error?: string } | undefined,
  formData: FormData,
) {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const supabase = await createClient();
  // The link in the email points at this site's own address, never at the request's Origin
  // header (which the sender controls: S-09). Local development may use its own origin.
  const origin = process.env.NODE_ENV === "production" ? SITE_URL : ((await headers()).get("origin") ?? SITE_URL);

  // With CAPTCHA on in Supabase Auth, the reset needs the Turnstile token too.
  const captcha = formData.get("captchaToken");
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/confirm?next=/admin/reset-password`,
    captchaToken: typeof captcha === "string" && captcha ? captcha : undefined,
  });
  if (error && /captcha/i.test(error.message)) return { error: "Please complete the “I’m human” check and try again." };

  // UC-14 A1: same generic message regardless of whether the email exists — no enumeration.
  return { message: "If an account exists for that email, a password reset link has been sent." };
}

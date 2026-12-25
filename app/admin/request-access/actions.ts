"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/admin";
import { clientIp } from "@/lib/admin/lockout";
import { rememberRequest } from "@/lib/admin/claim";
import { verifyTurnstile } from "@/lib/turnstile";
import { LEAKED_PASSWORD, isLeakedPassword } from "@/lib/leaked-password";
import { emailConfigured } from "@/lib/email";
import { notifyNewRequest, sendConfirmLink } from "@/lib/admin/notify";
import { SITE_URL } from "@/lib/constants";

export type RequestState = {
  error?: string;
  fieldErrors?: Partial<Record<"fullName" | "email" | "password" | "reason", string>>;
  /** Sent: the page shows "check your inbox". */
  done?: { email: string; mailed: boolean };
};

const NSU = /^[a-z0-9._%+-]+@northsouth\.edu$/;
const PER_IP_PER_DAY = 3;

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(80, "Keep your name under 80 characters."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .refine((v) => NSU.test(v), "Use your NSU email (it ends with @northsouth.edu)."),
  password: z.string().min(12, "Use at least 12 characters.").max(72, "Keep it under 72 characters."),
  memberId: z.union([z.literal(""), z.string().uuid()]),
  designation: z.string().trim().max(80),
  reason: z.string().trim().max(300, "Keep the reason under 300 characters."),
});

/**
 * "Request access": creates the account (email confirmation required) and a pending request.
 * Public sign-up is off in Supabase, so this server action is the only self-service way in; it
 * checks the NSU address, the human check and the per-address limit before anything is created.
 */
export async function requestAccess(_prev: RequestState | undefined, formData: FormData): Promise<RequestState> {
  const parsed = schema.safeParse({
    fullName: formData.get("fullName") ?? "",
    email: formData.get("email") ?? "",
    password: formData.get("password") ?? "",
    memberId: formData.get("memberId") ?? "",
    designation: formData.get("designation") ?? "",
    reason: formData.get("reason") ?? "",
  });
  if (!parsed.success) {
    const fieldErrors: RequestState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<RequestState["fieldErrors"]>;
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }
  const d = parsed.data;

  const ip = clientIp(await headers());
  const human = await verifyTurnstile(formData.get("captchaToken"), ip);
  if (human === "failed") return { error: 'Please complete the "I\'m human" check and try again.' };
  const service = serviceClient();
  if (human === "unavailable" || !service) return { error: "Requests are switched off right now. Ask the Super Admin to invite you instead." };
  // Before the daily limit: choosing another password isn't another request.
  if (await isLeakedPassword(d.password)) return { fieldErrors: { password: LEAKED_PASSWORD } };

  // Three requests per address per day (the address is stored only as a hash).
  const ipHash = createHash("sha256").update(`nsusc-admin-request:${ip}`).digest("hex");
  const since = new Date(Date.now() - 24 * 3600_000).toISOString();
  // Written down first and counted after, so several at once can't all slip under the limit.
  const { data: attempt, error: attemptError } = await service.from("admin_request_attempts").insert({ ip_hash: ipHash }).select("id").single();
  const { count, error: countError } = await service.from("admin_request_attempts").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  if (attemptError || countError || count === null) {
    console.error("[request-access] limit not checked:", (attemptError ?? countError)?.message);
    return { error: "Couldn't send the request. Try again in a few minutes." };
  }
  if (count > PER_IP_PER_DAY) {
    await service.from("admin_request_attempts").delete().eq("id", attempt.id);
    return { error: "Too many requests from this connection today. Try again tomorrow." };
  }

  // A member picked from the list must be on the live panel (the list only offers those).
  let memberId: string | null = null;
  let designation = d.designation || null;
  if (d.memberId) {
    const anon = await createClient();
    const { data: member } = await anon.from("members").select("id, designation").eq("id", d.memberId).maybeSingle();
    if (member) {
      memberId = member.id as string;
      designation = designation ?? ((member.designation as string | null) || null);
    }
  }

  // Exact matches (both tables hold lower-case emails): "%" and "_" are allowed in an address.
  // An open invitation stops here too, or a new confirmation link would replace the invited one.
  const [{ data: pending }, { data: invited }] = await Promise.all([
    service.from("admin_requests").select("id").eq("email", d.email).eq("status", "pending").limit(1),
    service.from("admin_invites").select("id").eq("email", d.email).is("accepted_at", null).is("revoked_at", null).gt("expires_at", new Date().toISOString()).limit(1),
  ]);
  if (pending?.length || invited?.length) return { error: "A request for this email is already waiting. Sign in to see it, or check your inbox for the link we sent." };

  // The account, unconfirmed. generateLink creates it and returns the confirmation token without
  // sending anything; the link goes out below.
  const confirmUrl = `${SITE_URL}/admin/confirm`;
  const startedAt = Date.now();
  const { data: link, error: linkError } = await service.auth.admin.generateLink({
    type: "signup",
    email: d.email,
    password: d.password,
    options: { data: { full_name: d.fullName }, redirectTo: confirmUrl },
  });
  if (linkError || !link?.user) {
    if (/already|registered|exists/i.test(linkError?.message ?? "")) {
      return { error: "An account with this email already exists. Sign in instead (or use Forgot password); you can ask again from there." };
    }
    if (/password/i.test(linkError?.message ?? "")) return { fieldErrors: { password: linkError!.message } };
    console.error("[request-access] account not created:", linkError?.message);
    return { error: "Couldn't create the account. Try again in a few minutes." };
  }

  // An unconfirmed account that was already there keeps its old password and isn't ours to delete.
  const isNew = Date.parse(link.user.created_at) >= startedAt - 10_000;

  const { error: insertError } = await service.from("admin_requests").insert({
    user_id: link.user.id,
    email: d.email,
    full_name: d.fullName,
    member_id: memberId,
    designation,
    reason: d.reason,
  });
  if (insertError) {
    // Don't leave an account with no request behind.
    if (isNew) await service.auth.admin.deleteUser(link.user.id);
    console.error("[request-access] request not saved:", insertError.message);
    return { error: "Couldn't save the request. Try again in a few minutes." };
  }

  if (isNew) await rememberRequest(link.user.id);

  // The confirmation email: ours (Resend) when it's set up, else Supabase's own mailer.
  let mailed = false;
  if (emailConfigured() && link.properties?.hashed_token) {
    mailed = await sendConfirmLink(d.email, d.fullName, `${confirmUrl}?token_hash=${encodeURIComponent(link.properties.hashed_token)}&type=signup`);
  }
  if (!mailed) {
    const anon = await createClient();
    const { error: resendError } = await anon.auth.resend({ type: "signup", email: d.email, options: { emailRedirectTo: confirmUrl } });
    mailed = !resendError;
    if (resendError) console.error("[request-access] confirmation email failed:", resendError.message);
  }

  await notifyNewRequest({ fullName: d.fullName, email: d.email, designation, reason: d.reason });
  return { done: { email: d.email, mailed } };
}

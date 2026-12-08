import { serviceClient } from "@/lib/supabase/admin";
import { sendMail } from "@/lib/email";
import { SITE_URL } from "@/lib/constants";
import { SECTION_LABEL, isSection } from "@/lib/admin/permissions";

/**
 * The emails around admin access. All go through lib/email.ts (Resend); each returns whether it
 * was sent, and nothing here throws: a missing email never blocks a decision.
 */

/** Active Super Admins' email addresses (needs the server key to read Auth). */
export async function superAdminEmails(): Promise<string[]> {
  const service = serviceClient();
  if (!service) return [];
  const { data } = await service.from("admins").select("user_id, expires_at").eq("role", "super_admin").is("deactivated_at", null);
  const ids = (data ?? []).filter((r) => !r.expires_at || new Date(r.expires_at as string) > new Date()).map((r) => r.user_id as string);
  const users = await Promise.all(ids.map((id) => service.auth.admin.getUserById(id)));
  return users.map((u) => u.data.user?.email).filter((e): e is string => Boolean(e));
}

const sectionList = (sections: string[]) => sections.filter(isSection).map((s) => SECTION_LABEL[s]).join(", ") || "none chosen";

export async function notifyNewRequest(r: { fullName: string; email: string; designation: string | null; sections: string[]; reason: string }) {
  const to = await superAdminEmails();
  if (!to.length) return false;
  return sendMail({
    to,
    subject: `Admin access request: ${r.fullName}`,
    replyTo: r.email,
    text: `${r.fullName} (${r.email}) asked for admin access.

Role in the club: ${r.designation || "not given"}
Sections: ${sectionList(r.sections)}
Reason: ${r.reason || "not given"}

Approve or reject it in Admin > Admin team > Requests:
${SITE_URL}/admin/dashboard/team`,
  });
}

export async function sendConfirmLink(email: string, fullName: string, link: string) {
  return sendMail({
    to: email,
    subject: "Confirm your email for NSU SC admin access",
    text: `Hi ${fullName.split(/\s+/)[0]},

You asked for admin access to the NSU Games & Sports Club website. Confirm this is your email address:
${link}

After that, the Super Admin looks at your request. You'll get an email when it's decided.

If this wasn't you, ignore this email.`,
  });
}

export async function notifyApproved(email: string, name: string | null) {
  return sendMail({
    to: email,
    subject: "You're in: NSU SC admin access approved",
    text: `Hi ${name?.split(/\s+/)[0] ?? "there"},

Your admin access was approved. Log in and set up your authenticator app (you'll be asked for it the first time):
${SITE_URL}/admin/login

You'll see the sections the Super Admin chose for you.`,
  });
}

export async function notifyRejected(email: string, name: string | null, note: string | null) {
  return sendMail({
    to: email,
    subject: "Your NSU SC admin access request",
    text: `Hi ${name?.split(/\s+/)[0] ?? "there"},

Your request for admin access wasn't approved this time.${note ? `\n\nNote from the Super Admin: ${note}` : ""}

If you think this is a mistake, reply to the Super Admin or ask again from the admin login.`,
  });
}

export async function notifyInfoRequested(email: string, name: string | null, question: string, replyTo: string | undefined) {
  return sendMail({
    to: email,
    subject: "A question about your NSU SC admin request",
    replyTo,
    text: `Hi ${name?.split(/\s+/)[0] ?? "there"},

The Super Admin has a question about your admin access request:

${question}

Reply to this email to answer. Your request stays open in the meantime:
${SITE_URL}/admin/waiting`,
  });
}

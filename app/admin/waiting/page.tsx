import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/session";
import { getSiteContent } from "@/lib/data/site-content";
import { FloodlightPage } from "@/components/auth/floodlight/Scenery";
import { WaitingRoom, type WaitingRequest } from "@/components/auth/floodlight/WaitingRoom";
import { logoutAction } from "@/lib/auth-actions";
import { askAgain, withdrawRequest } from "./actions";

export const metadata: Metadata = { title: "Waiting room" };
export const dynamic = "force-dynamic";

// An applicant's only screen: their own request and its status. No admin data, no admin pages.
export default async function WaitingPage() {
  const { supabase, user, gate } = await getAdminSession();
  if (!user) redirect("/admin/login");
  if (gate === "ok" || gate === "needs-mfa") redirect("/admin/dashboard");

  const [{ data: rows }, logoUrl] = await Promise.all([
    supabase
      .from("admin_requests")
      .select("id, full_name, email, designation, sections_requested, reason, status, decision_note, decided_at, info_request, info_requested_at, created_at, member:members(name, photo, designation)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1),
    getSiteContent("site_logo"),
  ]);
  const row = rows?.[0];
  if (!row) redirect("/admin/request-access");
  const member = (Array.isArray(row.member) ? row.member[0] : row.member) as { name: string; photo: string | null; designation: string | null } | null;

  const request: WaitingRequest = {
    id: row.id as string,
    fullName: row.full_name as string,
    email: row.email as string,
    designation: (row.designation as string | null) ?? member?.designation ?? null,
    photo: member?.photo ?? null,
    sections: (row.sections_requested as string[]) ?? [],
    reason: (row.reason as string) ?? "",
    status: row.status as WaitingRequest["status"],
    decisionNote: (row.decision_note as string | null) ?? null,
    decidedAt: (row.decided_at as string | null) ?? null,
    infoRequest: (row.info_request as string | null) ?? null,
    createdAt: row.created_at as string,
  };

  return (
    <FloodlightPage
      wide
      title="Waiting room"
      subline={request.status === "pending" ? "Your request is with the Super Admin." : "Your latest request for admin access."}
      logoUrl={logoUrl}
    >
      <WaitingRoom request={request} withdraw={withdrawRequest} askAgain={askAgain} logout={logoutAction} />
    </FloodlightPage>
  );
}

import Link from "next/link";
import { Inbox, MailPlus, UsersRound } from "lucide-react";
import { getAdminSession } from "@/lib/admin/session";
import { AdminButton, EmptyState, PageHeader, StatStrip } from "@/components/admin/ui/Backstage";
import { InviteRow, RequestCard, StaffPass } from "@/components/admin/team/TeamCards";
import { adminRows, authAccounts, openInvites, pendingRequests, scopeOptions } from "@/lib/admin/team-data";
import { presetLabel, visibleSections } from "@/lib/admin/permissions";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "requests", label: "Requests" },
  { key: "admins", label: "Admins" },
  { key: "invites", label: "Invites" },
] as const;
type Tab = (typeof TABS)[number]["key"];

const NOTICE: Record<string, string> = {
  approved: "Approved. They've been emailed and will set up their authenticator app on first sign-in.",
  "approved-nomail": "Approved. No email was sent (the admin email isn't set up), so tell them yourself.",
  saved: "Access saved.",
  invited: "Invitation sent. It's open for 7 days.",
  existing: "That email already had an account, so their access is live now.",
};

// Admin › Team (Super Admin only; see layout.tsx): requests, the admins as staff passes, invites.
export default async function TeamPage(props: { searchParams: Promise<{ tab?: string; notice?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase, user, access } = await getAdminSession();
  // Checked here as well as in the layout: emails and sign-ins are read with the server's key, and
  // in-app navigation renders a page without its layout.
  if (!access?.superAdmin) return null;
  const [requests, admins, invites, accounts, scopes] = await Promise.all([pendingRequests(supabase), adminRows(supabase), openInvites(supabase), authAccounts(), scopeOptions(supabase)]);
  const tab: Tab = (TABS.find((t) => t.key === searchParams.tab)?.key ?? (requests.length ? "requests" : "admins")) as Tab;
  const names = Object.fromEntries([...scopes.squads, ...scopes.series].map((o) => [o.id, o.name]));
  const activeSupers = admins.filter((a) => a.access.superAdmin && !a.deactivated && !a.expired).length;
  const notice = searchParams.notice ? NOTICE[searchParams.notice] : undefined;

  const counts: Record<Tab, number> = { requests: requests.length, admins: admins.length, invites: invites.length };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Admin team"
        title="The"
        outline="Team"
        subline="Who can open the Control Room, and what each person can do. Requests wait here for you; every decision goes in the audit log."
        actions={
          <AdminButton href="/admin/dashboard/team/access?invite=1" icon={MailPlus}>
            Invite admin
          </AdminButton>
        }
      />
      <StatStrip
        stats={[
          { label: "Waiting", value: requests.length, tone: "warn" },
          { label: "Admins", value: admins.filter((a) => !a.deactivated && !a.expired).length },
          { label: "Super Admins", value: activeSupers },
          { label: "Open invites", value: invites.length },
        ]}
      />

      {!accounts && (
        <p className="mt-6 rounded-[10px] border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-4 py-3 text-sm text-ink/85">
          Add SUPABASE_SERVICE_ROLE_KEY in Vercel to see emails, last sign-ins and MFA, and to send invitations.
        </p>
      )}
      {notice && (
        <p role="status" className="mt-6 rounded-[10px] border border-accent/40 bg-accent/[0.07] px-4 py-3 text-sm text-ink/85">
          {notice}
        </p>
      )}

      <nav aria-label="Admin team" className="mt-8 flex gap-1 border-b border-hi/10">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/dashboard/team?tab=${t.key}`}
            aria-current={tab === t.key ? "page" : undefined}
            className={cn(
              "relative -mb-px flex min-h-[44px] items-center gap-2 border-b-2 px-4 text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              tab === t.key ? "border-accent text-hi" : "border-transparent text-ink/60 hover:text-hi",
            )}
          >
            {t.label}
            <span className={cn("rounded-full px-1.5 font-mono text-[11px] leading-5", t.key === "requests" && counts.requests ? "bg-[#3fcfca] text-[#002e2c]" : "bg-hi/[0.07] text-ink/60")}>{counts[t.key]}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "requests" &&
          (requests.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {requests.map((r) => (
                <RequestCard key={r.id} r={r} />
              ))}
            </div>
          ) : (
            <EmptyState icon={Inbox} sentence="No requests waiting. New ones show up here, and you get an email." />
          ))}

        {tab === "admins" && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {admins.map((a) => {
              const account = accounts?.get(a.userId);
              const scope = [
                a.access.squadIds.length && !a.access.superAdmin ? `Squads: ${a.access.squadIds.map((id) => names[id] ?? "removed squad").join(", ")}` : null,
                a.access.seriesIds.length && !a.access.superAdmin ? `Series: ${a.access.seriesIds.map((id) => names[id] ?? "removed series").join(", ")}` : null,
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <StaffPass
                  key={a.userId}
                  superCount={activeSupers}
                  a={{
                    userId: a.userId,
                    name: a.name ?? account?.name ?? account?.email ?? "Admin",
                    email: account?.email ?? "(email hidden without the server key)",
                    photo: a.photo,
                    presetLabel: presetLabel(a.access),
                    superAdmin: a.access.superAdmin,
                    sections: visibleSections(a.access),
                    scope: scope || null,
                    lastSignIn: account?.lastSignIn ?? null,
                    mfa: account ? account.mfa : null,
                    expiresAt: a.expiresAt,
                    deactivated: a.deactivated,
                    expired: a.expired,
                    isMe: a.userId === user?.id,
                  }}
                />
              );
            })}
          </div>
        )}

        {tab === "invites" &&
          (invites.length ? (
            <ul className="divide-y divide-hi/[0.07] rounded-[14px] border border-hi/[0.08] bg-surface">
              {invites.map((i) => (
                <InviteRow key={i.id} i={i} />
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={UsersRound}
              sentence="No open invitations. Invite someone with their access chosen upfront; the link is good for 7 days."
              action={
                <AdminButton href="/admin/dashboard/team/access?invite=1" icon={MailPlus}>
                  Invite admin
                </AdminButton>
              }
            />
          ))}
      </div>

    </div>
  );
}

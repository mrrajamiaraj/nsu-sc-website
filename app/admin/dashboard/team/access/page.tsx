import { notFound } from "next/navigation";
import { getAdminSession } from "@/lib/admin/session";
import { Card, PageHeader } from "@/components/admin/ui/Backstage";
import { FIELD } from "@/components/admin/ui/field";
import { AccessMatrix, type MatrixInitial } from "@/components/admin/team/AccessMatrix";
import { adminRows, authAccounts, pendingRequests, scopeOptions } from "@/lib/admin/team-data";
import { PRESETS, SECTION_LABEL, isSection, normalise, type Permissions } from "@/lib/admin/permissions";
import { approveRequest, inviteAdmin, saveAccess } from "../actions";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const dayOf = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }) : "");

/**
 * Applicants no longer pick sections, so the grid starts empty. Older requests that did name
 * some start with those, view and edit only.
 */
function fromRequest(sections: string[]): Permissions {
  return normalise(Object.fromEntries(sections.filter(isSection).map((s) => [s, s === "audit_log" ? ["view"] : ["view", "edit"]])));
}

// The access matrix: approve a request (?request=), change an admin (?admin=), or invite (?invite=1).
export default async function AccessPage(
  props: { searchParams: Promise<{ request?: string; admin?: string; invite?: string }> }
) {
  const searchParams = await props.searchParams;
  const { supabase, user, access } = await getAdminSession();
  // Checked here as well as in the layout: emails and sign-ins are read with the server's key, and
  // in-app navigation renders a page without its layout.
  if (!access?.superAdmin) return null;
  const scopes = await scopeOptions(supabase);
  const label = "mb-1.5 block text-[13px] font-semibold text-ink/75";

  if (searchParams.request) {
    const r = (await pendingRequests(supabase)).find((x) => x.id === searchParams.request);
    if (!r) notFound();
    const initial: MatrixInitial = { role: "admin", permissions: fromRequest(r.sections), squadIds: [], seriesIds: [], expiresOn: scopes.termEnd ?? "" };
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader eyebrow="Admin team · approve" title="Approve" outline={r.fullName.split(/\s+/)[0] ?? "request"} subline="Choose the sections they get and what they can do in each. Pick a preset or tick them yourself." />
        <AccessMatrix
          action={approveRequest.bind(null, r.id)}
          initial={initial}
          squads={scopes.squads}
          series={scopes.series}
          termEnd={scopes.termEnd}
          requested={r.sections}
          submitLabel="Approve"
          cancelHref="/admin/dashboard/team?tab=requests"
          subject={
            <Card label="The request">
              <p className="text-[16px] font-semibold text-hi">{r.fullName}</p>
              <p className="font-mono text-[12px] text-ink/60">{r.email}</p>
              <p className="mt-1 text-[14px] text-ink/75">{r.member ? `On the panel${r.member.designation ? ` · ${r.member.designation}` : ""}` : (r.designation ?? "Role not given")}</p>
              {r.sections.some(isSection) && <p className="mt-2 text-[14px] text-ink/75">Asked for: {r.sections.filter(isSection).map((s) => SECTION_LABEL[s]).join(", ")}</p>}
              {r.reason && <p className="mt-2 text-[14px] italic text-ink/70">&ldquo;{r.reason}&rdquo;</p>}
            </Card>
          }
          extra={
            <Card label="Note">
              <label htmlFor="note" className={label}>
                Note for the record <span className="font-normal text-ink/50">(optional, kept with the decision)</span>
              </label>
              <textarea id="note" name="note" rows={2} maxLength={500} className={cn(FIELD, "py-3")} />
            </Card>
          }
        />
      </div>
    );
  }

  if (searchParams.admin) {
    const [rows, accounts] = await Promise.all([adminRows(supabase), authAccounts()]);
    const a = rows.find((x) => x.userId === searchParams.admin);
    if (!a) notFound();
    if (a.userId === user?.id) {
      return (
        <div className="mx-auto max-w-xl pt-10 text-center">
          <p className="text-ink/75">You can&apos;t change your own access. Ask another Super Admin.</p>
        </div>
      );
    }
    const account = accounts?.get(a.userId);
    const initial: MatrixInitial = {
      role: a.access.superAdmin ? "super_admin" : "admin",
      permissions: a.access.permissions,
      squadIds: a.access.squadIds,
      seriesIds: a.access.seriesIds,
      expiresOn: dayOf(a.expiresAt),
    };
    const name = a.name ?? account?.email ?? "Admin";
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader eyebrow="Admin team · access" title="Edit" outline="access" subline={`What ${name} can do. Saving asks for your authenticator code if it's been more than 15 minutes.`} />
        <AccessMatrix
          action={saveAccess.bind(null, a.userId)}
          initial={initial}
          squads={scopes.squads}
          series={scopes.series}
          termEnd={scopes.termEnd}
          lockedSuper={a.access.superAdmin}
          submitLabel="Save access"
          cancelHref="/admin/dashboard/team?tab=admins"
          subject={
            <Card label="Admin">
              <p className="text-[16px] font-semibold text-hi">{name}</p>
              {account?.email && <p className="font-mono text-[12px] text-ink/60">{account.email}</p>}
            </Card>
          }
        />
      </div>
    );
  }

  if (searchParams.invite) {
    const initial: MatrixInitial = { role: "admin", permissions: PRESETS.viewer.permissions, squadIds: [], seriesIds: [], expiresOn: scopes.termEnd ?? "" };
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader eyebrow="Admin team · invite" title="Invite" outline="an admin" subline="Their access is set now; it starts when they open the invitation and choose a password. The link is good for 7 days." />
        <AccessMatrix
          action={inviteAdmin}
          initial={initial}
          squads={scopes.squads}
          series={scopes.series}
          termEnd={scopes.termEnd}
          submitLabel="Send invitation"
          cancelHref="/admin/dashboard/team?tab=invites"
          subject={
            <Card label="Who">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className={label}>
                    Email
                  </label>
                  <input id="email" name="email" type="email" required autoComplete="off" className={cn(FIELD, "h-11")} />
                </div>
                <div>
                  <label htmlFor="fullName" className={label}>
                    Name <span className="font-normal text-ink/50">(optional)</span>
                  </label>
                  <input id="fullName" name="fullName" maxLength={80} autoComplete="off" className={cn(FIELD, "h-11")} />
                </div>
              </div>
            </Card>
          }
        />
      </div>
    );
  }

  notFound();
}

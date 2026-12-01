import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/admin";
import { adminProfile } from "@/lib/admin/guard";
import { ROLE_HELP, ROLE_LABEL, ROLES, isRole } from "@/lib/admin/roles";
import { AdminRow, InviteForm } from "./AdminForms";

export const dynamic = "force-dynamic";

// The admin list (super admins only): who has access, with which role, MFA and last sign-in.
export default async function AdminsPage() {
  const supabase = await createClient();
  const me = await adminProfile(supabase);
  if (me?.role !== "super_admin") redirect("/admin/dashboard");
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: rows }, { data: teams }] = await Promise.all([
    supabase.from("admins").select("user_id, role, squad_ids, deactivated_at, created_at").order("created_at"),
    supabase.from("teams").select("id, name").order("name"),
  ]);

  // Emails, last sign-in and MFA come from Supabase Auth (server key only).
  const service = serviceClient();
  const accounts = new Map<string, { email: string; lastSignIn: string | null; mfa: boolean }>();
  if (service) {
    const { data } = await service.auth.admin.listUsers({ page: 1, perPage: 200 });
    for (const u of data?.users ?? []) accounts.set(u.id, { email: u.email ?? "", lastSignIn: u.last_sign_in_at ?? null, mfa: (u.factors ?? []).some((f) => f.status === "verified") });
  }

  const squads = (teams ?? []).map((t) => ({ id: t.id as string, name: t.name as string }));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck aria-hidden className="h-5 w-5 text-accent" />
          <h1 className="font-display text-3xl font-semibold uppercase tracking-wide text-hi">Admins</h1>
        </div>
        <p className="mt-1 text-sm text-ink/60">Who can sign in to the Control Room, and what each person can change. Every admin needs an authenticator app.</p>
      </div>

      {!service && (
        <p className="rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
          Add SUPABASE_SERVICE_ROLE_KEY in Vercel to see emails and last sign-ins and to send invitations.
        </p>
      )}

      <section className="rounded-2xl border border-hi/10 bg-surface/70 p-5">
        <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-hi">Invite an admin</h2>
        <InviteForm squads={squads} />
        <dl className="mt-4 grid gap-2 text-xs text-ink/60 sm:grid-cols-2">
          {ROLES.map((r) => (
            <div key={r}>
              <dt className="inline font-semibold text-ink/80">{ROLE_LABEL[r]}: </dt>
              <dd className="inline">{ROLE_HELP[r]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-2xl border border-hi/10 bg-surface/70">
        <ul className="divide-y divide-hi/10">
          {(rows ?? []).map((r) => {
            const account = accounts.get(r.user_id as string);
            return (
              <AdminRow
                key={r.user_id as string}
                userId={r.user_id as string}
                email={account?.email || "(email hidden without the server key)"}
                role={isRole(r.role) ? r.role : "editor"}
                squadIds={(r.squad_ids as string[] | null) ?? []}
                active={!r.deactivated_at}
                mfa={account?.mfa ?? null}
                lastSignIn={account?.lastSignIn ?? null}
                isMe={r.user_id === user?.id}
                squads={squads}
              />
            );
          })}
        </ul>
      </section>
    </div>
  );
}

import Link from "next/link";
import { ChevronLeft, ChevronRight, ScrollText } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { commentary, type AuditRow } from "@/lib/admin/commentary";
import { EmptyState, PageHeader, StatStrip, buttonClass } from "@/components/admin/ui/Backstage";
import { AuditDays, type AuditDay } from "@/components/admin/audit/AuditDays";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 40;
const SIGN_INS = ["LOGIN", "LOGIN_FAILED", "LOGOUT", "MFA_ENROLLED", "MFA_VERIFIED", "PASSWORD_RESET"];
const KINDS = [
  { key: "all", label: "Everything" },
  { key: "edits", label: "Edits" },
  { key: "signins", label: "Sign-ins" },
] as const;
type Kind = (typeof KINDS)[number]["key"];

// The record name per table, so a line says "updated NCC'26" rather than an id.
const TITLE_COLUMN: Record<string, string> = {
  members: "name",
  players: "name",
  teams: "name",
  events: "name",
  event_series: "name",
  achievements: "title",
  blog_posts: "title",
  alumni: "name",
  sponsors: "name",
  panels: "name",
};

// "The match log": every admin change and sign-in, newest first, one line each, by day.
export default async function AuditLogPage({ searchParams }: { searchParams: Promise<{ page?: string; kind?: string }> }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const kind: Kind = KINDS.some((k) => k.key === params.kind) ? (params.kind as Kind) : "all";
  const from = (page - 1) * PAGE_SIZE;
  const signInList = `(${SIGN_INS.join(",")})`;
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  });

  const supabase = await createClient();
  let query = supabase.from("audit_log").select("id, action, target_table, target_id, actor_label, created_at, metadata", {
    count: "exact",
  });
  if (kind === "edits") query = query.not("action", "in", signInList);
  if (kind === "signins") query = query.in("action", SIGN_INS);
  const [{ data, count }, { count: total }, { count: todayCount }, { count: missed }] = await Promise.all([
    query.order("created_at", { ascending: false }).range(from, from + PAGE_SIZE - 1),
    supabase.from("audit_log").select("id", { count: "exact", head: true }),
    supabase.from("audit_log").select("id", { count: "exact", head: true }).gte("created_at", `${today}T00:00:00+06:00`),
    supabase.from("audit_log").select("id", { count: "exact", head: true }).eq("action", "LOGIN_FAILED").gte("created_at", weekAgo),
  ]);
  const rows = (data ?? []) as AuditRow[];
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  const titles: Record<string, string> = {};
  const byTable = new Map<string, string[]>();
  for (const row of rows)
    if (row.target_table && row.target_id && TITLE_COLUMN[row.target_table]) byTable.set(row.target_table, [...(byTable.get(row.target_table) ?? []), row.target_id]);
  await Promise.all(
    Array.from(byTable).map(async ([table, ids]) => {
      const column = TITLE_COLUMN[table];
      const { data: named } = await supabase
        .from(table)
        .select(`id, ${column}`)
        .in("id", Array.from(new Set(ids)));
      for (const r of (named ?? []) as unknown as Record<string, string>[]) titles[r.id] = r[column];
    }),
  );

  const days: AuditDay[] = [];
  for (const row of rows) {
    const line = commentary(row, titles);
    const last = days[days.length - 1];
    if (last && last.day === line.day) last.entries.push({ row, line });
    else days.push({ day: line.day, entries: [{ row, line }] });
  }
  const href = (next: { page?: number; kind?: Kind }) => {
    const k = next.kind ?? kind;
    const p = next.page ?? 1;
    const q = new URLSearchParams();
    if (k !== "all") q.set("kind", k);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return `/admin/dashboard/audit-log${s ? `?${s}` : ""}`;
  };

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / Audit log"
          title="The match"
          outline="Log"
          subline="Every change made in the admin and every sign-in, newest first. Times are Dhaka time."
        />
        <StatStrip
          stats={[
            { label: "Entries", value: total ?? 0 },
            { label: "Today", value: todayCount ?? 0 },
            {
              label: "Missed sign-ins, 7 days",
              value: missed ?? 0,
              tone: "warn",
            },
          ]}
        />
      </div>

      <nav aria-label="Show" className="flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <Link
            key={k.key}
            href={href({ kind: k.key })}
            aria-current={kind === k.key ? "page" : undefined}
            className={cn(
              "rounded-[10px] border px-3.5 py-2 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              kind === k.key ? "border-accent bg-accent/10 text-accent" : "border-hi/15 text-ink/75 hover:border-hi/30 hover:text-hi",
            )}
          >
            {k.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? <EmptyState icon={ScrollText} sentence={kind === "all" ? "Nothing logged yet." : "Nothing of this kind logged yet."} /> : <AuditDays days={days} />}

      {totalPages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between gap-3">
          {page > 1 ? (
            <Link href={href({ page: page - 1 })} className={buttonClass("secondary", "sm")}>
              <ChevronLeft className="h-4 w-4" />
              Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="font-mono text-[12px] text-ink/55">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link href={href({ page: page + 1 })} className={buttonClass("secondary", "sm")}>
              Older
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}

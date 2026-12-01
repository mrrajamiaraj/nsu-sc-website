import { Archive, ExternalLink, ShieldCheck } from "lucide-react";
import { AdminButton, Card, EmptyState, MetaLine, PageHeader, StatusChip, ago } from "@/components/admin/ui/Backstage";
import { DownloadButton, RunNowButton } from "@/components/admin/backups/BackupControls";
import type { Backup } from "@/lib/backups";
import { cn } from "@/lib/utils";

const RUNBOOK = "https://github.com/mrrajamiaraj/nsu-sc-website/blob/main/docs/BACKUP-RESTORE.md";
const mb = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
const mono = "font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55";

export interface BackupsData {
  missing: string[]; // Vercel variables not set (names only)
  canRun: boolean;
  backups: Backup[];
  listError: string | null;
  lastDownload: string | null;
  now: number;
  overdueDays: number;
  linkMinutes: number;
}

type Actions = {
  download: (key: string) => Promise<{ url?: string; error?: string }>;
  run: () => Promise<{ ok?: true; error?: string }>;
};

function Counts({ tables }: { tables: Record<string, number> }) {
  const rows = Object.entries(tables).sort(([a], [b]) => a.localeCompare(b));
  return (
    <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
      {rows.map(([name, n]) => (
        <div key={name} className="flex items-baseline justify-between gap-3 border-b border-hi/[0.06] py-1">
          <dt className="truncate font-mono text-[11.5px] text-ink/65">{name}</dt>
          <dd className="font-mono text-[12px] tabular-nums text-hi">{n.toLocaleString("en-GB")}</dd>
        </div>
      ))}
    </dl>
  );
}

// "The vault": the weekly database backups, a 10-minute download link each, a "Run now", how old
// the newest one is, and how to restore one. Super admins only.
export function BackupsView({ data, actions }: { data: BackupsData; actions: Actions }) {
  const latest = data.backups[0] ?? null;
  const ageDays = latest ? Math.floor((data.now - Date.parse(latest.modified)) / 86400000) : null;
  const overdue = ageDays === null || ageDays > data.overdueDays;
  const weekly = data.backups.filter((b) => b.kind === "weekly").length;
  const monthly = data.backups.filter((b) => b.kind === "monthly").length;
  const configured = data.missing.length === 0;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Backstage / Logs / Backups"
        title="The"
        outline="Vault"
        subline="An encrypted copy of the database every Sunday at 02:30, kept in a private bucket: the last 8 weeks and the last 12 months. Download one each month and keep it offline."
        actions={configured ? <RunNowButton action={actions.run} disabled={!data.canRun} /> : undefined}
      />

      {!configured ? (
        <Card number="00" label="Not set up yet" className="max-w-3xl">
          <p className="text-[14px] text-ink/75">This page needs its own read-only R2 key on Vercel. Missing:</p>
          <ul className="mt-3 space-y-1">
            {data.missing.map((name) => (
              <li key={name} className="font-mono text-[13px] text-hi">
                {name}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-ink/60">The Setup section of the runbook lists every step, including the GitHub secrets the weekly job needs.</p>
          <div className="mt-4">
            <AdminButton href={RUNBOOK} variant="secondary" size="sm" icon={ExternalLink}>
              Open the runbook
            </AdminButton>
          </div>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className={cn("rounded-[14px] border bg-surface px-4 py-3 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)] sm:col-span-2", overdue ? "border-[#F87171]/50" : "border-hi/10")}>
              <p className={mono}>Last backup</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p className="font-display text-[26px] font-extrabold uppercase leading-none text-hi">{latest ? when(latest.modified) : "None yet"}</p>
                {overdue ? <StatusChip status="error">Backup overdue</StatusChip> : <StatusChip status="live">On schedule</StatusChip>}
              </div>
              <p className="mt-1.5 text-[13px] text-ink/60">
                {latest ? `${ago(latest.modified, data.now) ?? "just now"}. ` : ""}
                {overdue ? `Nothing newer than ${data.overdueDays} days: check the Actions tab on GitHub, or run one now.` : "The next one runs on Sunday at 02:30."}
              </p>
            </div>
            <div className="rounded-[14px] border border-hi/10 bg-surface px-4 py-3 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]">
              <p className={mono}>Kept</p>
              <p className="mt-2 font-display text-[26px] font-extrabold uppercase leading-none text-hi">
                {weekly}
                <span className="text-ink/40">/8</span> · {monthly}
                <span className="text-ink/40">/12</span>
              </p>
              <p className="mt-1.5 text-[13px] text-ink/60">Weekly · monthly</p>
            </div>
            <div className={cn("rounded-[14px] border bg-surface px-4 py-3 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]", data.lastDownload && data.now - Date.parse(data.lastDownload) <= 30 * 86400000 ? "border-hi/10" : "border-[#FBBF24]/45")}>
              <p className={mono}>Last downloaded</p>
              <p className="mt-2 font-display text-[26px] font-extrabold uppercase leading-none text-hi">{data.lastDownload ? (ago(data.lastDownload, data.now) ?? "today") : "Never"}</p>
              <p className="mt-1.5 text-[13px] text-ink/60">Once a month, kept offline.</p>
            </div>
          </div>

          {data.listError ? (
            <p role="alert" className="rounded-[10px] border border-[#F87171]/40 px-4 py-3 text-[14px] text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]">
              {data.listError}
            </p>
          ) : data.backups.length === 0 ? (
            <EmptyState icon={Archive} sentence="No backups yet. The first runs on Sunday at 02:30, or start one now." />
          ) : (
            <ul className="space-y-3">
              {data.backups.map((b) => (
                <li key={b.key} className="rounded-[14px] border border-hi/[0.08] bg-surface p-4 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)] sm:p-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusChip status={b.kind === "monthly" ? "published" : "draft"}>{b.kind === "monthly" ? "Monthly" : "Weekly"}</StatusChip>
                        <p className="font-display text-[20px] font-extrabold uppercase leading-none text-hi">{b.stamp}</p>
                      </div>
                      <MetaLine
                        className="mt-1.5"
                        items={[mb(b.size), b.manifest && `${b.manifest.total_rows.toLocaleString("en-GB")} rows in ${Object.keys(b.manifest.tables).length} tables`, `Saved ${when(b.modified)}`]}
                      />
                    </div>
                    <DownloadButton backupKey={b.key} action={actions.download} />
                  </div>
                  {b.manifest && (
                    <details className="group mt-3">
                      <summary className="cursor-pointer list-none font-mono text-[11px] uppercase tracking-[0.12em] text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent [&::-webkit-details-marker]:hidden">
                        <span className="group-open:hidden">Show row counts</span>
                        <span className="hidden group-open:inline">Hide row counts</span>
                      </summary>
                      <Counts tables={b.manifest.tables} />
                    </details>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="flex items-center gap-2 text-[13px] text-ink/60">
            <ShieldCheck aria-hidden className="h-4 w-4 shrink-0 text-accent" />
            Each download link works for {data.linkMinutes} minutes and is logged with your name. The file is encrypted: you need the backup passphrase to open it.
          </p>
        </>
      )}

      <Card number="01" label="Restoring a backup" className="max-w-3xl">
        <ol className="list-decimal space-y-3 pl-5 text-[14px] leading-relaxed text-ink/80 marker:font-mono marker:text-[12px] marker:text-accent">
          <li>
            Decrypt and unpack it (you&rsquo;ll be asked for the passphrase):
            <pre className="mt-1.5 overflow-x-auto rounded-[8px] bg-surface-2 px-3 py-2 font-mono text-[12px] text-hi">gpg --decrypt nsusc-db-DATE.tar.gz.gpg &gt; backup.tar.gz{"\n"}tar xzf backup.tar.gz</pre>
          </li>
          <li>Make a new Supabase project (never restore over the live one), and copy its session pooler connection string.</li>
          <li>
            Load roles, then structure, then the rows with triggers off:
            <pre className="mt-1.5 overflow-x-auto rounded-[8px] bg-surface-2 px-3 py-2 font-mono text-[12px] text-hi">
              psql --single-transaction -v ON_ERROR_STOP=1 --dbname &quot;$NEW_DB_URL&quot; \{"\n"}  --file roles.sql --file schema.sql \{"\n"}  --command &quot;SET session_replication_role = replica&quot; \{"\n"}  --file data.sql
            </pre>
          </li>
          <li>Check the row counts against manifest.json, point the Vercel variables at the new project and redeploy.</li>
          <li>Logins aren&rsquo;t in the backup: invite each admin again, then give them their role in Admins.</li>
        </ol>
        <div className="mt-5">
          <AdminButton href={RUNBOOK} variant="secondary" size="sm" icon={ExternalLink}>
            Full runbook
          </AdminButton>
        </div>
      </Card>
    </div>
  );
}

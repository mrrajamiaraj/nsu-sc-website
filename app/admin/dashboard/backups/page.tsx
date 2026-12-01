import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { adminProfile } from "@/lib/admin/guard";
import { BackupsView } from "@/components/admin/backups/BackupsView";
import { LINK_SECONDS, OVERDUE_DAYS, canStartBackup, listBackups, missingBackupEnv, type Backup } from "@/lib/backups";
import { downloadBackup, runBackupNow } from "./actions";

export const dynamic = "force-dynamic";

// Database backups (super admins only; the dashboard layout already requires two-step sign-in).
export default async function BackupsPage() {
  const supabase = await createClient();
  const me = await adminProfile(supabase);
  if (me?.role !== "super_admin") redirect("/admin/dashboard");

  const missing = missingBackupEnv();
  let backups: Backup[] = [];
  let listError: string | null = null;
  if (missing.length === 0) {
    try {
      backups = await listBackups();
    } catch {
      listError = "Couldn't read the backup bucket. Check that the R2 key on Vercel can read nsusc-backups.";
    }
  }
  const { data: last } = await supabase.from("audit_log").select("created_at").eq("action", "BACKUP_DOWNLOADED").order("created_at", { ascending: false }).limit(1).maybeSingle();

  return (
    <BackupsView
      data={{
        missing,
        canRun: canStartBackup(),
        backups,
        listError,
        lastDownload: (last?.created_at as string | null) ?? null,
        now: Date.now(),
        overdueDays: OVERDUE_DAYS,
        linkMinutes: LINK_SECONDS / 60,
      }}
      actions={{ download: downloadBackup, run: runBackupNow }}
    />
  );
}

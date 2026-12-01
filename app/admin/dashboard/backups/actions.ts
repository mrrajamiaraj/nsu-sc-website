"use server";

import { requireAdmin } from "@/lib/admin/guard";
import { SUPER } from "@/lib/admin/roles";
import { logAuditEvent } from "@/lib/audit";
import { backupLink, backupsConfigured, canStartBackup, isBackupKey, startBackupWorkflow } from "@/lib/backups";

type Result = { url?: string; error?: string };

/** A 10-minute download link for one backup; logged as "Backup downloaded" (who and when). */
export async function downloadBackup(key: string): Promise<Result> {
  const supabase = await requireAdmin(SUPER);
  if (!backupsConfigured()) return { error: "Backups aren't set up on this site yet." };
  if (!isBackupKey(key)) return { error: "That isn't a backup file." };
  const url = backupLink(key);
  await logAuditEvent(supabase, { action: "BACKUP_DOWNLOADED", metadata: { key } });
  return { url };
}

/** Starts the backup workflow on GitHub ("Run backup now"). */
export async function runBackupNow(): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin(SUPER);
  if (!canStartBackup()) return { error: "Starting a backup from here needs GITHUB_ACTIONS_TOKEN on Vercel. Use Run workflow on GitHub instead." };
  const error = await startBackupWorkflow();
  if (error) return { error };
  await logAuditEvent(supabase, { action: "BACKUP_STARTED" });
  return { ok: true };
}

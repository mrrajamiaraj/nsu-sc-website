import { GetObjectCommand, ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { presignGet } from "@/lib/backups-sign";

// The database backups in the private R2 bucket "nsusc-backups", written each week by
// .github/workflows/backup.yml. Server only: the keys are read-only R2 credentials of their own
// (not the media bucket's), and the files are only ever handed out as 10-minute signed links.

export const BACKUP_BUCKET = "nsusc-backups";
export const LINK_SECONDS = 600;
export const OVERDUE_DAYS = 8;
const ENV = ["BACKUP_R2_ACCOUNT_ID", "BACKUP_R2_ACCESS_KEY_ID", "BACKUP_R2_SECRET_ACCESS_KEY"] as const;

/** Names of the Vercel variables the page still needs (names only, never values). */
export const missingBackupEnv = () => ENV.filter((name) => !process.env[name]);
export const backupsConfigured = () => missingBackupEnv().length === 0;
/** "Run backup now" also needs a GitHub token allowed to start the workflow. */
export const canStartBackup = () => Boolean(process.env.GITHUB_ACTIONS_TOKEN);

const host = () => `${process.env.BACKUP_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;
function client() {
  return new S3Client({
    region: "auto",
    endpoint: `https://${host()}`,
    credentials: { accessKeyId: process.env.BACKUP_R2_ACCESS_KEY_ID!, secretAccessKey: process.env.BACKUP_R2_SECRET_ACCESS_KEY! },
    // R2 doesn't take the SDK's default flexible checksums (see lib/storage.ts).
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

export interface Manifest {
  date: string;
  created_at: string;
  commit: string;
  tables: Record<string, number>;
  total_rows: number;
}

export interface Backup {
  key: string; // "weekly/nsusc-db-2026-12-06.tar.gz.gpg"
  kind: "weekly" | "monthly";
  stamp: string; // "2026-12-06" or "2026-12"
  size: number;
  modified: string; // ISO
  manifest: Manifest | null;
}

// "weekly/nsusc-db-2026-12-06.tar.gz.gpg" -> weekly, "2026-12-06"
const FILE = /^(weekly|monthly)\/nsusc-db-(\d{4}-\d{2}(?:-\d{2})?)\.tar\.gz\.gpg$/;
export const isBackupKey = (key: string) => FILE.test(key);

async function readManifest(s3: S3Client, kind: string, stamp: string): Promise<Manifest | null> {
  try {
    const res = await s3.send(new GetObjectCommand({ Bucket: BACKUP_BUCKET, Key: `${kind}/manifest-${stamp}.json` }));
    const text = await res.Body?.transformToString();
    const parsed = text ? (JSON.parse(text) as Manifest) : null;
    return parsed && typeof parsed.tables === "object" ? parsed : null;
  } catch {
    return null;
  }
}

/** Every stored backup, newest first, each with its manifest (row counts only). */
export async function listBackups(): Promise<Backup[]> {
  const s3 = client();
  const found: Omit<Backup, "manifest">[] = [];
  for (const prefix of ["weekly/", "monthly/"]) {
    let token: string | undefined;
    do {
      const page = await s3.send(new ListObjectsV2Command({ Bucket: BACKUP_BUCKET, Prefix: prefix, ContinuationToken: token }));
      for (const o of page.Contents ?? []) {
        const m = o.Key ? FILE.exec(o.Key) : null;
        if (m) found.push({ key: o.Key!, kind: m[1] as Backup["kind"], stamp: m[2], size: o.Size ?? 0, modified: (o.LastModified ?? new Date(0)).toISOString() });
      }
      token = page.IsTruncated ? page.NextContinuationToken : undefined;
    } while (token);
  }
  const withManifests = await Promise.all(found.map(async (b) => ({ ...b, manifest: await readManifest(s3, b.kind, b.stamp) })));
  return withManifests.sort((a, b) => b.modified.localeCompare(a.modified));
}

/** A link that downloads one backup for the next 10 minutes. */
export function backupLink(key: string): string {
  return presignGet({
    host: host(),
    path: `/${BACKUP_BUCKET}/${key}`,
    accessKeyId: process.env.BACKUP_R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.BACKUP_R2_SECRET_ACCESS_KEY!,
    region: "auto",
    expiresIn: LINK_SECONDS,
  });
}

/** Starts .github/workflows/backup.yml on main. Returns an error sentence, or null. */
export async function startBackupWorkflow(): Promise<string | null> {
  const repo = process.env.BACKUP_GITHUB_REPO || "mrrajamiaraj/nsu-sc-website";
  const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/backup.yml/dispatches`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_ACTIONS_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ref: "main" }),
    cache: "no-store",
  });
  if (res.status === 204) return null;
  if (res.status === 401 || res.status === 403) return "GitHub refused the token. It needs Actions: write on this repository.";
  if (res.status === 404) return "GitHub can't find the backup workflow. Is backup.yml on main, and can the token see this repository?";
  return `GitHub answered ${res.status}. Try again, or start it from the repository's Actions tab.`;
}

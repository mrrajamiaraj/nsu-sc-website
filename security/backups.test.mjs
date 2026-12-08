// Unit tests for the database backups (docs/BACKUP-RESTORE.md). Run: node --test security/backups.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { presignGet } from "../lib/backups-sign.ts";
import { checkBackupDownload } from "../lib/admin/attention.ts";
import { navFor } from "../lib/admin/nav.ts";
import { commentary } from "../lib/admin/commentary.ts";

test("signed links match AWS's own Signature V4 example", () => {
  // docs.aws.amazon.com/AmazonS3/latest/API/sigv4-query-string-auth.html (worked example)
  const url = presignGet({
    host: "examplebucket.s3.amazonaws.com",
    path: "/test.txt",
    accessKeyId: "AKIAIOSFODNN7EXAMPLE",
    secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    region: "us-east-1",
    expiresIn: 86400,
    now: new Date("2013-05-24T00:00:00Z"),
  });
  assert.equal(new URL(url).searchParams.get("X-Amz-Signature"), "aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404");
  assert.match(url, /^https:\/\/examplebucket\.s3\.amazonaws\.com\/test\.txt\?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAIOSFODNN7EXAMPLE%2F20130524%2Fus-east-1%2Fs3%2Faws4_request&/);
});

test("R2 links are path style, last 10 minutes and never carry the secret", () => {
  const url = new URL(
    presignGet({ host: "acct.r2.cloudflarestorage.com", path: "/nsusc-backups/weekly/nsusc-db-2026-12-06.tar.gz.gpg", accessKeyId: "AK", secretAccessKey: "SECRET-VALUE", region: "auto", expiresIn: 600 }),
  );
  assert.equal(url.pathname, "/nsusc-backups/weekly/nsusc-db-2026-12-06.tar.gz.gpg");
  assert.equal(url.searchParams.get("X-Amz-Expires"), "600");
  assert.match(url.searchParams.get("X-Amz-Credential"), /^AK\/\d{8}\/auto\/s3\/aws4_request$/);
  assert.ok(!url.href.includes("SECRET-VALUE"));
});

test("the monthly download reminder", () => {
  const now = new Date("2026-12-31T12:00:00Z");
  assert.equal(checkBackupDownload(false, null, now)[0].id, "backup-setup");
  assert.equal(checkBackupDownload(true, null, now)[0].detail, "No backup has been downloaded yet.");
  assert.deepEqual(checkBackupDownload(true, "2026-12-10T08:00:00Z", now), []);
  const late = checkBackupDownload(true, "2026-11-20T08:00:00Z", now);
  assert.equal(late[0].label, "Download this month's backup and keep it offline");
  assert.equal(late[0].detail, "Last downloaded 41 days ago.");
  assert.equal(late[0].href, "/admin/dashboard/backups");
});

test("only admins with Backups access see Backups", async () => {
  const { PRESETS } = await import("../lib/admin/permissions.ts");
  const has = (access) => navFor(access).some((g) => g.items.some((i) => i.href === "/admin/dashboard/backups"));
  const as = (k) => ({ superAdmin: PRESETS[k].superAdmin, permissions: PRESETS[k].permissions, squadIds: [], seriesIds: [] });
  assert.equal(has(as("super_admin")), true);
  assert.equal(has({ superAdmin: false, permissions: { backups: ["view"] }, squadIds: [], seriesIds: [] }), true);
  for (const k of ["editor", "squad_manager", "gazette_writer", "viewer"]) assert.equal(has(as(k)), false, k);
  assert.equal(has(null), false);
});

test("backup actions read as sentences in the audit log", () => {
  const row = { id: "1", target_table: null, target_id: null, actor_label: "eraj@x.com", created_at: "2026-12-06T10:00:00Z" };
  assert.equal(commentary({ ...row, action: "BACKUP_DOWNLOADED" }).text, "eraj downloaded a database backup");
  assert.equal(commentary({ ...row, action: "BACKUP_STARTED" }).text, "eraj started a database backup");
});

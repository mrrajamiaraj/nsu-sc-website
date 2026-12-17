# Database backups and restore

Every Sunday at 02:30 (Dhaka), `.github/workflows/backup.yml` dumps the Supabase database,
encrypts it with a passphrase (GPG, AES-256) and uploads it to the **private** Cloudflare R2
bucket `nsusc-backups`:

| Where | What | Kept |
| --- | --- | --- |
| `weekly/nsusc-db-YYYY-MM-DD.tar.gz.gpg` | every run | last 8 |
| `monthly/nsusc-db-YYYY-MM.tar.gz.gpg` | the first successful run of each month (normally the first Sunday) | last 12 |
| `weekly/manifest-YYYY-MM-DD.json`, `monthly/manifest-YYYY-MM.json` | row counts per table, commit and date. **Counts only, no data**, not encrypted | with its backup |

Inside each `.tar.gz.gpg`:

- `schema.sql`: tables, RLS policies, functions, triggers (every schema except Supabase's own).
- `roles.sql`: database roles.
- `data.sql`: the rows of every table in `public` (including `contact_details`, `audit_log`, `revisions`).
- `manifest.json`: the same counts as the manifest next to it.

**Not in the backup:**
- Logins (`auth` schema: accounts, password hashes, authenticator secrets). They're left out on
  purpose. After a restore, admins are invited again (step 5 below).
- Photos and videos. They live in the R2 media bucket, not in the database.

The admin's **Backups** page (Super Admins only) lists the backups, makes a 10-minute download
link for each one (logged in the audit log) and can start a run. The Control Room's Fitness
check reminds super admins when nobody has downloaded a backup for 30 days.

---

## Setup (once)

### 1. The bucket

1. Cloudflare → R2 → **Create bucket** `nsusc-backups`.
2. Leave it private. Under Settings: **Public access: R2.dev subdomain disabled**, and no custom
   domain.

### 2. Two R2 API tokens (R2 → Manage R2 API tokens)

| Token | Permission | Bucket | Used by |
| --- | --- | --- | --- |
| `nsusc-backups-writer` | Object Read & Write | `nsusc-backups` only | the GitHub workflow |
| `nsusc-backups-reader` | Object Read only | `nsusc-backups` only | Vercel (the Backups page) |

Don't reuse the media bucket's keys.

### 3. The passphrase

Make a long random passphrase, for example `openssl rand -base64 32`. Store it in the club's
password manager, and keep a second copy offline (on paper, in a sealed envelope with the
President or the advisor).

**Without the passphrase, no backup can be opened, by anyone.**

### 4. GitHub repository secrets

Settings → Secrets and variables → Actions → New repository secret:

| Secret | Value |
| --- | --- |
| `SUPABASE_DB_URL` | Session pooler connection string for the read-only role `nsusc_backup` (below): `postgresql://nsusc_backup.<project-ref>:<password>@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres` |
| `BACKUP_PASSPHRASE` | the passphrase from step 3 |
| `BACKUP_R2_ACCOUNT_ID` | the Cloudflare account ID |
| `BACKUP_R2_ACCESS_KEY_ID` | the writer token's Access Key ID |
| `BACKUP_R2_SECRET_ACCESS_KEY` | the writer token's Secret Access Key |

Until all five are set, the workflow skips with a warning instead of failing.

**The backup login.** The workflow doesn't use the `postgres` password. It logs in as
`nsusc_backup`, a role that can only read: member of `pg_read_all_data`, `BYPASSRLS` (so the
dump sees every row), `default_transaction_read_only = on`, at most 3 connections. A leaked
`SUPABASE_DB_URL` can read the data but not change or delete it. To change its password
(e.g. if the secret leaks), make a new random one and run, in the SQL editor:

```sql
alter role nsusc_backup password '<new password>';
```

then update the `SUPABASE_DB_URL` secret. To recreate the role from scratch:

```sql
create role nsusc_backup login bypassrls connection limit 3 password '<password>';
grant pg_read_all_data to nsusc_backup;
alter role nsusc_backup set default_transaction_read_only = on;
alter role nsusc_backup set statement_timeout = '10min';
```

Because this role can't `SET ROLE postgres`, the workflow runs the Supabase CLI's dump script
(from `supabase db dump --dry-run`) without its `--role "postgres"` flag.

### 5. Vercel environment variables

Production only, marked **Sensitive**:

| Variable | Value |
| --- | --- |
| `BACKUP_R2_ACCOUNT_ID` | the Cloudflare account ID |
| `BACKUP_R2_ACCESS_KEY_ID` | the **reader** token's Access Key ID |
| `BACKUP_R2_SECRET_ACCESS_KEY` | the **reader** token's Secret Access Key |
| `GITHUB_ACTIONS_TOKEN` (optional, for "Run backup now") | a fine-grained GitHub token: repository access **only nsu-sc-website**, permission **Actions: Read and write**, nothing else, with an expiry |

Redeploy afterwards.

### 6. First run and checks

1. GitHub → Actions → **Database backup** → **Run workflow** (or "Run backup now" on the
   Backups page).
2. When it's green, check that `weekly/nsusc-db-<today>.tar.gz.gpg` and its manifest are in the
   bucket.
3. Download it from the Backups page and decrypt it (below). Compare `manifest.json` with the
   live database:
   ```sql
   select count(*) from public.members;  -- etc., or the counts on the Backups page
   ```
4. Check that the file isn't public: opening
   `https://<account>.r2.cloudflarestorage.com/nsusc-backups/weekly/<file>` without a signed link
   must answer *Unauthorized / Access Denied*.
5. Sign in as an editor (not a super admin): the Backups item must not appear, and
   `/admin/dashboard/backups` must send you back to the Control Room.

---

## Decrypt

```bash
gpg --decrypt nsusc-db-2026-12-06.tar.gz.gpg > backup.tar.gz   # asks for the passphrase
tar xzf backup.tar.gz                                          # schema.sql roles.sql data.sql manifest.json
```

On Windows, Git Bash includes `gpg` and `tar`.

## Restore

Never restore over the live project. Restore into a **new** Supabase project (or a branch), check
it, then switch the site over.

1. Create the new project. Copy its **Session pooler** connection string as `NEW_DB_URL`.
2. Load roles, then structure, then the rows, with triggers off while the rows go in:
   ```bash
   psql --single-transaction --variable ON_ERROR_STOP=1 --dbname "$NEW_DB_URL" \
     --file roles.sql \
     --file schema.sql \
     --command "SET session_replication_role = replica" \
     --file data.sql
   ```
3. Check the counts against `manifest.json`:
   ```bash
   psql "$NEW_DB_URL" -At -c "select count(*) from public.members"
   ```
4. Point Vercel at the new project:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`;
   - in the new project, Authentication settings: sign-ups off, minimum password length 12,
     TOTP MFA on, CAPTCHA (Turnstile secret);
   - redeploy.
5. **Admins:** logins aren't in the backup, so the restored `public.admins` rows point at
   accounts that don't exist in the new project.
   1. In the new project, invite each admin (Supabase → Authentication → Invite).
   2. Replace their rows:
      ```sql
      delete from public.admins;  -- the old accounts' rows
      insert into public.admins (user_id, role)
      select id, 'super_admin' from auth.users where email = 'first.admin@example.org';
      ```
   3. Each admin sets a password and enrols their authenticator app again. The first super
      admin can then invite the rest from Admin → Admins.

## Monthly test (10 minutes)

Restore the latest monthly backup somewhere disposable and compare the counts:

- **Locally:** `supabase start`, then run step 2 with
  `NEW_DB_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres` and compare with
  `manifest.json`. Then `supabase stop --no-backup`.
- **Or** in a temporary Supabase project, deleted afterwards.

Then delete the decrypted files (`schema.sql`, `roles.sql`, `data.sql`, `backup.tar.gz`). They
contain members' contact details.

## When a backup fails

- GitHub emails the repository owner when the scheduled run fails.
- The Backups page shows **Backup overdue** when the newest backup is more than 8 days old.

The job stops before uploading if:
- a dump is empty;
- a core table (members, panels, teams, players, events, achievements, blog_posts, alumni,
  alumni_class_years, site_content, sponsors, admins) has 0 rows when the previous backup had
  some. That usually means data was deleted: look at the audit log and the Bench before the
  next run.

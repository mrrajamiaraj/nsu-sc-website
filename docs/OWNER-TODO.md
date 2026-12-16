# Owner to-do list

Things only you (the site owner) can do: pushing, dashboard settings, secrets and club content.
Written 2026-12-08. Tick items off as you go. Claude can't enter secrets or passwords for you.

## 1. Do first (the live site needs it)

- [x] **Push `main` to GitHub.** Done 2026-12-08; deployed. 8 commits are waiting (a3bed0a … 226c294). The newest one (multi-admin) matches the database change already applied on 2026-12-08, so the live admin is out of step until you push.
  - `git push origin main`, then check the Vercel deploy is green and `/admin/login` opens.
- [ ] **Vercel › Settings › Environment Variables (Production):**
  - [x] `RESEND_API_KEY` (done 2026-12-08): sends the access-request and approval emails.
  - [x] `EMAIL_FROM` (done 2026-12-08): the sender, e.g. `NSU SC <admin@nsusc.org>` (the domain must be verified in Resend).
  - [x] `TURNSTILE_SECRET_KEY` (done 2026-12-08, new widget; Supabase CAPTCHA secret must match): the request-access form refuses submissions in production without it.
  - Redeploy after adding them.
- [ ] **Supabase › Authentication › URL Configuration › Redirect URLs:** add `https://nsusc.org/admin/confirm` and `https://nsusc.org/admin/welcome`.

## 2. Soon

- [ ] **Custom SMTP in Supabase** (Authentication › Emails › SMTP), e.g. with Resend, so invitation and reset emails aren't held back by Supabase's built-in sending limit.
- [ ] **Backups** (docs/BACKUP-RESTORE.md, "Setup"). Done 2026-12-09: bucket, tokens, passphrase (move it to a password manager), all 5 GitHub secrets (read-only DB role `nsusc_backup`), Vercel vars; first backup OK from branch `fix/backup-readonly-role` (2073 rows, 30 tables). Left: merge that branch to main, one test restore. Original note: the private R2 bucket `nsusc-backups`, 2 R2 tokens, the passphrase, 5 GitHub secrets and the Vercel variables. Then run the workflow once by hand, check it's green, and do one test restore.
- [x] **GitHub repo secrets for CI** (done 2026-12-09): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `R2_PUBLIC_URL`, so the security workflow's page scan runs.
- [ ] **Try the new admin flows once after the push:** request access with an NSU email, approve it, send an invite, and revoke it.

## 3. Club content (in the admin, no code)

- [ ] **Join form link:** `registration_settings.google_form_url` is still the placeholder `https://forms.google.com/nsusc-membership` while sign-ups are open. Put in the real Google Form link (Admin › Registration).
- [ ] **Founding year:** Admin › About still says Established 1992 and "since 1992"; you confirmed **1995**.
- [ ] **Panel term end:** Admin › Members › Panels › the live panel › "Term ends on". New admins' access defaults to this date.
- [ ] Social media links for the Contact page (they stay hidden until set).
- [ ] 8 empty class years in Alumni (1996-99 to 2008-09): fill them or delete them.
- [ ] Data typos: the Shuttle Masters 2026 end date (2026-10-02), Sports Carnival S01 has no date, and NCL 2022 and NFL 2022 share the same "Runner's-up" banner.
- [ ] An unused showcase video is uploaded on the homepage settings: use it or remove it.

## 4. Optional / when you can

- [ ] **Faster photos:** serve media from a Cloudflare custom domain instead of `pub-….r2.dev`, then set `NEXT_PUBLIC_MEDIA_URL` in Vercel.
- [ ] **Leaked-password protection** in Supabase Auth (Pro plan only).
- [ ] Migration `0033_achievement_congrats.sql` (the "Send congrats" count on achievement pages) is written but not applied; tell Claude if you want it.

## 5. Security audit follow-ups

Full report (kept outside the repo, which is public): `C:\Users\rajam\Documents\nsusc-security-audit-2026-12-08.md`. The owner-side items from it:

- [ ] **Vercel › Environment Variables:** remove `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` from **Preview** (previews can currently write to the live photo bucket), and skip preview builds for `dependabot/*` branches (Settings › Git › Ignored Build Step).
- [ ] **GitHub › Settings › Branches:** protect `main` (require a pull request and the Security checks; no force-push).
- [ ] **GitHub Actions:** open the failing "secrets" (gitleaks) job of the Security run on `main` and check what it flagged.
- [ ] **Cloudflare DNS:** add a DMARC record, e.g. `_dmarc` TXT `v=DMARC1; p=none; rua=mailto:<club inbox>`. Add CAA (`0 issue "letsencrypt.org"`) and turn on DNSSEC (then add the DS record at Namecheap).
- [ ] **Vercel › Domains:** redirect `www.nsusc.org` to `nsusc.org`.
- [ ] **Supabase › Authentication › Sessions:** shorten the access-token (JWT) expiry to 15–30 minutes.
- [ ] **A second Super Admin** (another committee officer) once the push is live, and club-owned or shared owner accounts on GitHub, Vercel, Supabase, Cloudflare and Namecheap, each with 2 owners using MFA.
- [ ] **Plan the Next.js upgrade** (14 → 15.5/16): the current version has unpatched denial-of-service advisories. Claude can do this on a branch when you say so.
- [ ] Code fixes from the report (Claude can do these when asked): the `/auth/confirm` redirect check, tighter admin read rules, audit-log inserts, drop the unused anonymous sign-up table and storage bucket, data retention, counter rate limits, CSP enforcement.

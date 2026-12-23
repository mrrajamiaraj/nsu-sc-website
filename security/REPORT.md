# Security audit and bug hunt: nsusc.org

Audited 2026-11-30 to 2026-12-01 against `main` (then Next.js 14.2.35, on Vercel, Supabase, Cloudflare R2).
Everything was tested on the local build. Nothing was written to the production database,
and no load or destructive tests were run. Follow-ups of 2026-12-24 are below; the site now
runs Next.js 15.5.31 and `npm audit --omit=dev` finds nothing.

## Follow-ups, 2026-12-24

**Run in this order.** Migrations 0033 and 0042 were missing in the production database on
24 December 2026 (`achievement_congrats` answered 404 with the public key). They come first,
and before the code: without 0042 the visitor limits can't count, and congrats are refused.

1. `supabase/migrations/0033_achievement_congrats.sql`, then `0042_audit_follow_ups.sql`.
2. Deploy the code.
3. `0043_mfa_in_the_database.sql`. After the deploy: older code calls `send_congrats()` with the
   public key, which 0043 refuses.

| ID | Area | Severity | How to reproduce (before the fix) | Impact | Fix | Commit | Test |
|----|------|----------|-----------------------------------|--------|-----|--------|------|
| S-14 | Database / MFA | **High** (pending: 0043) | Sign in with an admin's password only (an aal1 session) and call the Supabase API directly with the public key: `PATCH /rest/v1/teams`, `GET /rest/v1/contact_details`. The rules checked the admin list, not the authenticator code. | A stolen password was enough to read private contacts, the audit log and the change history, change any content and, for a Super Admin, add admins. MFA only guarded the website. | `private.is_super_admin()` and `private.has_permission()` need an aal2 session. `public.is_admin()` and an admin's own row still work before the code, because signing in needs them. The login page's welcome name no longer reads contacts. | 0571a9f | `security/db-rules.mjs`: an admin at aal1 can't change 7 tables, read contacts, audit log or history, or add an admin; all of it fails without 0043 |
| S-15 | Public counters | Medium (`send_congrats` pending: 0043) | `POST /rest/v1/rpc/send_congrats` with the public key, as often as you like. Separately, `withinLimit()` let every call through when its count failed. | Anyone could run up a count, past the per-visitor limit. | `send_congrats()` is for the server only. A limit that can't be counted refuses and logs why. | 0571a9f, c34fb08 | `security/db-rules.mjs` (visitor and signed-in calls refused), `security/unit.test.mjs` |
| S-16 | Access requests | Medium (fixed) | Break the count or insert on `admin_request_attempts`: the request went through, uncounted. | The limit of three accounts a day per address switched itself off without a word. | Either failure stops the request and is logged. | c34fb08 | `security/unit.test.mjs` |
| S-17 | Waiting room | Low (fixed) | Withdraw a request and ask again, over and over. | Each round emailed the Super Admin. | Three requests per account in 24 hours, withdrawn ones included; past that nothing is saved or sent. | 939ffb0 | `security/unit.test.mjs` |
| S-18 | HTTP headers | Low (fixed) | `/admin` enforced a small CSP and only reported the full one. | Less protection against XSS where it matters most. | `/admin` enforces the same policy as the public pages. `/launch` still reports. | 8f0a2e8 | Every admin feature that loads something, in a browser (see the pull request) |
| S-19 | Sign-in links | Low (fixed) | `POST /api/admin/confirm` or `/welcome` with `Origin: null`: a 500. | Noise in the logs; nothing got through. | One `sameOrigin()` helper answers 403. | 4861840 | `security/unit.test.mjs` |

## Do these first (only you can)

Update 2026-12-01: the database part is now one migration, `supabase/migrations/0034_security_hardening.sql`.
It moves contact details into `contact_details`, adds the admin list (`admins`), makes every
write admin-only, and moves the login lockout to the server. **Order matters**: the new app code
needs the migration and the key, so do steps 1–4 before pushing the code.

Status 2026-12-01 (evening): done: sign-ups off, minimum password length 12, migrations
0034 + 0035 and RUN-ALL applied to production, the four major-upgrade Dependabot PRs closed,
`NEXT_PUBLIC_IMAGE_VARIANTS` on Preview. Security Advisor: only "leaked password protection"
(Pro plan only) is left.

Status 2026-12-24: also done: `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY` and
`NEXT_PUBLIC_MEDIA_URL` are set in Vercel, admin MFA and Turnstile are live, and the site is on
Next.js 15.5.31.

| # | Still to do (only you can) | Where | Fixes |
|---|------|-------|-------|
| 1 | **Done.** ~~Add `SUPABASE_SERVICE_ROLE_KEY`~~ to Vercel (Settings → Environment Variables), type **Sensitive**, Production only. Copy it from Supabase → Project Settings → API Keys (`service_role`). Never prefix it with `NEXT_PUBLIC_`. Then the code can be pushed. | Vercel | S-13 |
| 2 | **Done.** After the push: log in and set up the authenticator app (QR code). | nsusc.org/admin | S-12 |
| 3 | **Done** (the secret is also in Vercel as `TURNSTILE_SECRET_KEY`, for "Request access"; it must match the one in Supabase). **Turnstile**: Cloudflare → Turnstile → add a widget for `nsusc.org`. Site key → Vercel `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (Production, redeploy). Secret key → Supabase → Authentication → Attack Protection → CAPTCHA (Turnstile). Vercel first, or logins fail. | Cloudflare, Vercel, Supabase | S-13 |
| 4 | `NEXT_PUBLIC_MEDIA_URL=https://media.nsusc.org`: **done**. Left: turn off the bucket's `r2.dev` address. | Vercel, Cloudflare R2 | S-11 |
| 5 | A preview database needs a free project slot (the organisation is at its 2 free projects) or the Pro plan. | Supabase | — |
| 6 | After 0034 retired an official's player photo: `node scripts/delete-retired-photos.mjs --apply`. | terminal | — |
| 7 | Optional: hstspreload.org (check every subdomain serves HTTPS first; hard to undo). | hstspreload.org | S-07 |

## Findings

These are the findings of 2026-12-01. Severity: **Critical**, then **High**, **Medium**, **Low**.

| ID | Area | Severity | How to reproduce (before the fix) | Impact | Fix | Commit | Test |
|----|------|----------|-----------------------------------|--------|-----|--------|------|
| S-10 | Auth / RLS | **Critical** (fixed) | `GET /auth/v1/settings` returns `disable_signup: false`. Sign up with any email, confirm it, then `PATCH /rest/v1/teams` with that session: the database rules allow every signed-in account to write. | Anyone could edit or delete any content on the site. They would also get into /admin, because `is_admin()` doesn't exist yet and the code then treats every signed-in account as an admin. | Turn off sign-ups (step 1). Migration 0034 adds `public.admins` and `is_admin()` (not callable by visitors), replaces every insert/update/delete rule on the 15 content tables with an admin-only one, limits the audit log and the `media` bucket to admins, and takes the reorder/activate functions away from visitors. | 0034 | `node security/db-rules.mjs` (CI): a signed-in non-admin can't change any table or upload |
| S-01 | Database / personal data | **Critical** (fixed) | With the public key from the browser bundle: `select email, phone from members` returns 88 emails and 87 phones; `players` 122 and 122; `alumni` 140 phones. | Anyone could download every member's, player's and alumnus's contact details. | Migration 0034 moves every email, phone and WhatsApp into `contact_details` and drops the old columns. Visitors can read a row only when "Show contact publicly" is on (off by default; a switch on each member, player and alumni form). | 865e1e5, 0034 | `node security/db-rules.mjs` (CI): `members?select=email` and `alumni?select=phone` fail for anon |
| S-02 | Pages / personal data | **Critical** (fixed) | View the source of `/teams/football-men`: 44 emails and 40 phones in the page. `/about` had 88 member emails. | Personal data in public HTML, where search engines and scrapers pick it up. | Public pages read only public columns. Team pages link to Facebook only. Executives on About get a "Message" link to the contact form instead of an email address. | 865e1e5 | `node security/pii-scan.mjs` (CI): PASS on all 12 routes |
| S-03 | Admin actions | **High** (fixed) | The middleware checks only that someone is signed in. Server Actions are plain POSTs, so any signed-in account could call one. R2 photo uploads and deletes have no database rule behind them. | Non-admins could upload or delete files and, until S-10 is fixed, edit any content. | `requireAdmin()` (signed in and on the admin list) is the first line of all 59 admin actions. | 63874e7 | `node security/check-admin-guards.mjs` (CI) |
| S-06 | Dependencies | **High** (fixed) | `npm audit --omit=dev`: 1 critical and 5 high. | Known flaws in sharp (image decoding), zod (memory), and tiptap/prosemirror (XSS when pasting into the editor). | Updated sharp 0.35.6, zod 4.6.7, tiptap 3.35.1 and prosemirror-view. Next.js 14.2.35 and its postcss went with the move to 15.5.31. `npm audit --omit=dev`: 0 vulnerabilities on 2026-12-24. | bd672cb, aad125f, PR 20 | `npm audit` in CI (blocks on high and critical) |
| S-04 | Login redirect | Medium (fixed) | `/admin/login?next=/%09/evil.com`: the old `safeNext()` let it through, and browsers drop the tab, which leaves `//evil.com`. | After signing in, an admin could be sent to a look-alike site (phishing). | Control characters and backslashes are refused, and the path must resolve to the same origin. | ed79cfe | `security/unit.test.mjs` |
| S-05 | Uploads | Medium (fixed) | Upload an SVG or HTML file labelled `image/png`: only the browser-sent type was checked. | Files went to sharp's riskier decoders (SVG, HEIF). A video's stored Content-Type was whatever the uploader sent. | Magic-byte check (JPG, PNG, WebP; MP4, WebM), a 40-megapixel cap, and the type taken from the file's content. Re-encoding with sharp (strips EXIF and GPS) and random file names were already in place. | 1f6e7e0 | `security/unit.test.mjs` |
| S-07 | HTTP headers | Medium (fixed) | No CSP or COOP; HSTS without includeSubDomains; `X-Frame-Options: SAMEORIGIN`. | Less defence in depth against XSS and clickjacking. | Enforced: `frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'none'`, `form-action 'self'`, DENY, and COOP same-origin. HSTS adds `includeSubDomains; preload`. The full CSP is enforced on the public pages and, since 2026-12-24, on `/admin` (S-18). It has no nonces, because those would make every page uncached. | 31433bb | Every resource on 8 key pages is within the policy |
| S-08 | XSS via CMS links | Medium (fixed) | Save `javascript:alert(1)` as a member's Facebook link: `z.string().url()` accepts it. | A click on the icon runs code on nsusc.org. All 365 stored links were checked; none were like that. | Saving accepts https:// only. `lib/mappers.ts` drops any non-web link before display. Blog links that open a new tab get `rel="noopener noreferrer"`. The blog HTML sanitiser was already sound. | 47a5a29 | `security/unit.test.mjs` (includes the brief's payloads) |
| S-11 | Storage | Medium (the variable is set; step 4 is left) | Production `<img>` addresses use `pub-….r2.dev`. | That address is rate-limited, gets no Cloudflare caching or rules, and can't be secured by domain. | `media.nsusc.org` serves the files, and `NEXT_PUBLIC_MEDIA_URL` is set in Vercel, so the image loader uses it. | — | — |
| S-09 | Password reset | Low (fixed) | The reset link was built from the request's `Origin` header. | With a permissive Supabase redirect list, a forged Origin could send the reset token to another site. | Production uses `NEXT_PUBLIC_SITE_URL`. | de4ea11 | — |
| S-13 | Login lockout | **High** (fixed) | `admin_check_lockout()` and `admin_record_login_result()` were callable with the public key, and the lockout was one shared row. Calling `admin_record_login_result(false, …)` five times locked the real admin out for 15 minutes, as often as anyone liked; calling it with `true` reset the lockout. | Anyone could keep the admins out, or brute-force without the limit. | Lockout per (IP + email) hash; the functions are service-role only and run from the server's login action. Turnstile on login and forgot-password. | 0034 | `security/db-rules.mjs` (lockout per key, anon refused), `security/unit.test.mjs` (key) |
| S-12 | Auth settings / MFA | Medium (fixed; the database side is S-14) | Password only. | A leaked or reused password was enough. | Admin pages, admin actions and the image route need aal2: an authenticator-app code after the password (`/admin/mfa`, first time with a QR code). | this change | `security/unit.test.mjs` (aal1 is refused) |

### Checked and fine

- **Secrets.** No R2 key, service-role key or other secret in the client bundle (`.next/static`).
  No `.env` file has ever been committed. The two "AWS key" matches in git history are base64
  noise inside Lighthouse screenshots (`.gitleaks.toml` allows those paths). The service-role key
  is only in Vercel (`SUPABASE_SERVICE_ROLE_KEY`, server side). Vercel stores the R2 secrets as Sensitive, with Production and Preview set separately.
- **Builds.** No public source maps, and `poweredByHeader: false`.
- **Next.js.** 15.5.31 includes the fix for the `x-middleware-subrequest` middleware bypass (fixed in 14.2.25 and 15.2.3).
- **Login.** Generic "Wrong email or password"; 5 tries per IP per 10 minutes, plus an account
  lockout. Forgot password gives the same message for every email. Cookies are HttpOnly,
  Secure and SameSite=Lax. Logout signs out and clears the cookies.
- **Audit log.** `audit_log` exists and admin actions write to it. The public sees 0 rows.
- **SQL.** Only the query builder and RPCs with parameters. All proposal functions now use
  `SET search_path = ''`.
- **Raw HTML.** Every `dangerouslySetInnerHTML` is either JSON-LD (constants, or escaped
  with `<` → `<`), the theme scripts, a generated QR SVG, or blog HTML sanitised on save
  and again on render.
- **Images.** `remotePatterns` has no wildcards, and the optimiser is off (custom loader).
- **Contact form.** It opens the visitor's own email app (`mailto:`) and never posts to the
  server, so no Turnstile, honeypot or server rate limit is needed.
- **robots.txt** disallows `/admin` and `/api/admin`, and admin pages are noindex.

## Bug hunt

- **Crawl** (`node security/crawl.mjs`, local build): 195 pages reached from `/`, **0 errors**,
  10 redirects (all intended), 572 images, **0 broken**.
- **Old ID links:** `/events/<uuid>`, `/achievements/<uuid>` and `/teams/<uuid>` redirect
  (308) to their slugs.
- **B-01 (Low):** `/blog/<uuid>` redirects to the blog list, not the post, when the database
  row isn't one of the published stories. Not fixed yet.
- **Cross-browser, tap targets, axe:** covered by the existing `.github/workflows/responsive.yml`
  (Chromium, Firefox and WebKit at 360 to 1920px; 44px targets; serious axe issues). Contrast in
  both themes: `qa/theme-contrast.mjs`.

## Not covered by this pass

These need a preview database with seeded data, real devices, or dashboard access:

- **Backups and PITR:** check the plan and do a restore test on a branch.
- **Admin end-to-end in Playwright** (login → MFA → edit → publish): needs a test admin on a preview database. The database rules themselves are tested by `security/db-rules.mjs` (259 checks on an in-memory Postgres).
- **Data edge cases:** empty squads, 40+ players, Bangla names, and the Dhaka midnight
  boundaries for event status, all with seeded preview data.
- **Memory profiling:** after 20 page navigations, plus Safari, Samsung Internet and the Facebook in-app browser on real devices.
- **Lighthouse budgets:** `lighthouse.yml` exists; budgets haven't been re-checked since the perf pass.

## CI added

`.github/workflows/security.yml` runs on every push and pull request, and weekly:

- typecheck, lint, the unit tests, the admin-guard check and the database rules test;
- `npm audit` (blocks on high and critical advisories in what the site ships);
- gitleaks over the full history;
- a production build that is scanned for personal data and crawled for broken pages and images.

`.github/dependabot.yml` opens weekly update pull requests.
Run locally: `node --test security/unit.test.mjs`, `node security/check-admin-guards.mjs`,
`node security/pii-scan.mjs`, `node security/crawl.mjs`.

## Admin hygiene

- Every admin uses a unique password from a password manager, never one shared within the club.
- MFA on for every admin account, in Supabase, Vercel, Cloudflare and GitHub.
- When the panel changes, remove the outgoing admins:
  `delete from public.admins where user_id = (select id from auth.users where email = '…');`
  Then remove them as members in Vercel, Cloudflare and GitHub, and rotate the R2 keys if they ever had them.
- Write down who has owner access to Supabase, Vercel, Cloudflare R2, the domain registrar and
  GitHub. Have at least two owners each, never one person only.
- Never paste keys into chats, documents or commits. If one leaks, rotate it in the provider's dashboard.

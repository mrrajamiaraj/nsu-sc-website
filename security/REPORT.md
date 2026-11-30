# Security audit and bug hunt: nsusc.org

Audited 2026-11-30 to 2026-12-01 against `main` (Next.js 14.2.35 on Vercel, Supabase, Cloudflare R2).
Everything was tested on the local build. Nothing was written to the production database,
and no load or destructive tests were run.

## Do these first (only you can)

Update 2026-12-01: the database part is now one migration, `supabase/migrations/0034_security_hardening.sql`.
It moves contact details into `contact_details`, adds the admin list (`admins`), makes every
write admin-only, and moves the login lockout to the server. **Order matters**: the new app code
needs the migration and the key, so do steps 1–4 before pushing the code.

| # | What | Where | Fixes |
|---|------|-------|-------|
| 1 | **Turn off public sign-ups.** Authentication → Sign In / Providers → Email → untick "Allow new users to sign up". Add admins later with "Invite user", then add their id to `public.admins`. | Supabase dashboard | S-10 |
| 2 | **Add `SUPABASE_SERVICE_ROLE_KEY`** to Vercel (Settings → Environment Variables), type **Sensitive**, Production only. Copy it from Supabase → Project Settings → API Keys (`service_role`). Never prefix it with `NEXT_PUBLIC_`. | Vercel | S-13 |
| 3 | **Run `supabase/migrations/0034_security_hardening.sql`** in the SQL Editor. It is one transaction and refuses to drop the old columns unless every email and phone was copied. Then run `docs/proposals/RUN-ALL.sql` and check the admin list it prints. | Supabase SQL Editor | S-01, S-10, S-13 |
| 4 | Push the code. On your next admin login you set up an authenticator app (QR code); every login after that asks for its 6-digit code. | — | S-12 |
| 5 | **Turnstile**: Cloudflare → Turnstile → add a widget for `nsusc.org`. Put the **site key** in Vercel as `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (Production, redeploy), and the **secret key** in Supabase → Authentication → Attack Protection → CAPTCHA (provider Turnstile). Do the Vercel part first: once Supabase requires it, logins without the widget fail. | Cloudflare, Vercel, Supabase | S-13 |
| 6 | Auth settings: minimum password length 12. Leaked-password protection needs the Supabase Pro plan; on Free, use a password manager instead. | Supabase → Authentication | S-12 |
| 7 | Run the **Security Advisor** (Advisors → Security) after step 3 and send me what it lists. Expected to remain: leaked-password protection (Free plan) and "authenticated can execute SECURITY DEFINER function `is_admin`" (intended: the rules need it). | Supabase dashboard | A2 |
| 8 | Add `NEXT_PUBLIC_MEDIA_URL=https://media.nsusc.org` (Production and Preview) and redeploy. After a week, turn off the bucket's public `r2.dev` address in Cloudflare. | Vercel, Cloudflare R2 | S-11 |
| 9 | Optional: a second free Supabase project for Preview deployments (Free plan has no branches), with its own URL, anon key and service key in Vercel's **Preview** environment. | Supabase, Vercel | — |
| 10 | Optional: submit nsusc.org to hstspreload.org. Check first that every subdomain serves HTTPS; this is hard to undo. | hstspreload.org | S-07 |

## Findings

Severity: **Critical**, then **High**, **Medium**, **Low**. "Pending" means the code is ready
and the change still needs step 1 or 2 above.

| ID | Area | Severity | How to reproduce (before the fix) | Impact | Fix | Commit | Test |
|----|------|----------|-----------------------------------|--------|-----|--------|------|
| S-10 | Auth / RLS | **Critical** (pending: steps 1 and 3) | `GET /auth/v1/settings` returns `disable_signup: false`. Sign up with any email, confirm it, then `PATCH /rest/v1/teams` with that session: the database rules allow every signed-in account to write. | Anyone could edit or delete any content on the site. They would also get into /admin, because `is_admin()` doesn't exist yet and the code then treats every signed-in account as an admin. | Turn off sign-ups (step 1). Migration 0034 adds `public.admins` and `is_admin()` (not callable by visitors), replaces every insert/update/delete rule on the 15 content tables with an admin-only one, limits the audit log and the `media` bucket to admins, and takes the reorder/activate functions away from visitors. | 0034 | `node security/db-rules.mjs` (CI): a signed-in non-admin can't change any table or upload |
| S-01 | Database / personal data | **Critical** (pending: step 3) | With the public key from the browser bundle: `select email, phone from members` returns 88 emails and 87 phones; `players` 122 and 122; `alumni` 140 phones. | Anyone could download every member's, player's and alumnus's contact details. | Migration 0034 moves every email, phone and WhatsApp into `contact_details` and drops the old columns. Visitors can read a row only when "Show contact publicly" is on (off by default; a switch on each member, player and alumni form). | 865e1e5, 0034 | `node security/db-rules.mjs` (CI): `members?select=email` and `alumni?select=phone` fail for anon |
| S-02 | Pages / personal data | **Critical** (fixed) | View the source of `/teams/football-men`: 44 emails and 40 phones in the page. `/about` had 88 member emails. | Personal data in public HTML, where search engines and scrapers pick it up. | Public pages read only public columns. Team pages link to Facebook only. Executives on About get a "Message" link to the contact form instead of an email address. | 865e1e5 | `node security/pii-scan.mjs` (CI): PASS on all 12 routes |
| S-03 | Admin actions | **High** (fixed) | The middleware checks only that someone is signed in. Server Actions are plain POSTs, so any signed-in account could call one. R2 photo uploads and deletes have no database rule behind them. | Non-admins could upload or delete files and, until S-10 is fixed, edit any content. | `requireAdmin()` (signed in and on the admin list) is the first line of all 59 admin actions. | 63874e7 | `node security/check-admin-guards.mjs` (CI) |
| S-06 | Dependencies | **High** (partly fixed) | `npm audit --omit=dev`: 1 critical and 5 high. | Known flaws in sharp (image decoding), zod (memory), and tiptap/prosemirror (XSS when pasting into the editor). | Updated sharp 0.35.6, zod 4.6.7, tiptap 3.35.1 and prosemirror-view. **Left over:** next@14.2.35 (critical: an image-optimiser DoS; the optimiser is off here and `/_next/image` returns 404, so it can't be reached) and its bundled postcss (build-time only). Clearing both needs **Next 16**, a planned migration of its own. | bd672cb | `npm audit` in CI (reports, doesn't block, until Next 16) |
| S-04 | Login redirect | Medium (fixed) | `/admin/login?next=/%09/evil.com`: the old `safeNext()` let it through, and browsers drop the tab, which leaves `//evil.com`. | After signing in, an admin could be sent to a look-alike site (phishing). | Control characters and backslashes are refused, and the path must resolve to the same origin. | ed79cfe | `security/unit.test.mjs` |
| S-05 | Uploads | Medium (fixed) | Upload an SVG or HTML file labelled `image/png`: only the browser-sent type was checked. | Files went to sharp's riskier decoders (SVG, HEIF). A video's stored Content-Type was whatever the uploader sent. | Magic-byte check (JPG, PNG, WebP; MP4, WebM), a 40-megapixel cap, and the type taken from the file's content. Re-encoding with sharp (strips EXIF and GPS) and random file names were already in place. | 1f6e7e0 | `security/unit.test.mjs` |
| S-07 | HTTP headers | Medium (fixed) | No CSP or COOP; HSTS without includeSubDomains; `X-Frame-Options: SAMEORIGIN`. | Less defence in depth against XSS and clickjacking. | Enforced: `frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'none'`, `form-action 'self'`, DENY, and COOP same-origin. HSTS adds `includeSubDomains; preload`. The full CSP runs **Report-Only**; switch it to enforcing after a quiet week. It has no nonces, because those would make every page uncached. | 31433bb | Every resource on 8 key pages is within the policy |
| S-08 | XSS via CMS links | Medium (fixed) | Save `javascript:alert(1)` as a member's Facebook link: `z.string().url()` accepts it. | A click on the icon runs code on nsusc.org. All 365 stored links were checked; none were like that. | Saving accepts https:// only. `lib/mappers.ts` drops any non-web link before display. Blog links that open a new tab get `rel="noopener noreferrer"`. The blog HTML sanitiser was already sound. | 47a5a29 | `security/unit.test.mjs` (includes the brief's payloads) |
| S-11 | Storage | Medium (step 5) | Production `<img>` addresses use `pub-….r2.dev`. | That address is rate-limited, gets no Cloudflare caching or rules, and can't be secured by domain. | `media.nsusc.org` already serves the files (checked: 200). Only the Vercel variable is missing; the image loader switches automatically. | — | — |
| S-09 | Password reset | Low (fixed) | The reset link was built from the request's `Origin` header. | With a permissive Supabase redirect list, a forged Origin could send the reset token to another site. | Production uses `NEXT_PUBLIC_SITE_URL`. | de4ea11 | — |
| S-13 | Login lockout | **High** (pending: steps 2–3) | `admin_check_lockout()` and `admin_record_login_result()` were callable with the public key, and the lockout was one shared row. Calling `admin_record_login_result(false, …)` five times locked the real admin out for 15 minutes, as often as anyone liked; calling it with `true` reset the lockout. | Anyone could keep the admins out, or brute-force without the limit. | Lockout per (IP + email) hash; the functions are service-role only and run from the server's login action. Turnstile on login and forgot-password once step 5 is done. | 0034 | `security/db-rules.mjs` (lockout per key, anon refused), `security/unit.test.mjs` (key) |
| S-12 | Auth settings / MFA | Medium (in code; steps 4 and 6) | Password only. | A leaked or reused password was enough. | Admin pages, admin actions and the image route need aal2: an authenticator-app code after the password (`/admin/mfa`, first time with a QR code). | this change | `security/unit.test.mjs` (aal1 is refused) |

### Checked and fine

- **Secrets.** No R2 key, service-role key or other secret in the client bundle (`.next/static`).
  No `.env` file has ever been committed. The two "AWS key" matches in git history are base64
  noise inside Lighthouse screenshots (`.gitleaks.toml` allows those paths). No service-role key
  exists anywhere. Vercel stores the R2 secrets as Sensitive, with Production and Preview set separately.
- **Builds.** No public source maps, and `poweredByHeader: false`.
- **Next.js.** 14.2.35 includes the fix for the `x-middleware-subrequest` middleware bypass (fixed in 14.2.25).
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
- **MFA enforcement in code:** require AAL2 for admin pages once admins have enrolled TOTP.
- **Admin end-to-end in Playwright** (login → MFA → edit → publish): needs a test admin on a preview database. The database rules themselves are tested by `security/db-rules.mjs` (61 checks on an in-memory Postgres).
- **Data edge cases:** empty squads, 40+ players, Bangla names, and the Dhaka midnight
  boundaries for event status, all with seeded preview data.
- **Memory profiling:** after 20 page navigations, plus Safari, Samsung Internet and the Facebook in-app browser on real devices.
- **Lighthouse budgets:** `lighthouse.yml` exists; budgets haven't been re-checked since the perf pass.

## CI added

`.github/workflows/security.yml` runs on every push and pull request, and weekly:

- typecheck, lint, the unit tests, the admin-guard check and the database rules test;
- `npm audit` (reports without blocking until Next 16);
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

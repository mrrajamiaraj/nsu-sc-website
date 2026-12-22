# NSU Games and Sports Club website

[![Security](https://github.com/mrrajamiaraj/nsu-sc-website/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/mrrajamiaraj/nsu-sc-website/actions/workflows/security.yml)

The website of North South University's sports club, with its own content management system. Club members edit events, teams, results, photos and blog posts in an admin panel; visitors see the changes on [nsusc.org](https://nsusc.org).

## What it does

- **Public pages:** home, events and results, teams and players, achievements, members, alumni, blog, about and contact
- **Admin panel:** content editing, photo uploads, access requests, an activity log and database backups
- **Launch control:** a countdown that opens the site at a set time

## Built with

| Part | Choice |
|---|---|
| App | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| Data and login | Supabase Postgres with row level security, two-factor login for admins |
| Images | Cloudflare R2, resized with sharp |
| Hosting | Vercel, Tokyo region |

```mermaid
flowchart LR
    V[Visitor] --> N[Next.js on Vercel]
    A[Admin<br/>password and code] --> N
    N -->|public columns only| S[(Supabase Postgres)]
    N -->|checked admin actions| S
    N -->|resized photos| R[Cloudflare R2]
    G[Weekly GitHub Action] -->|encrypted copy| B[Private backup bucket]
    S --> G
```

## Run it locally

You need Node.js 22 or newer and a Supabase project.

```bash
git clone https://github.com/mrrajamiaraj/nsu-sc-website.git
cd nsu-sc-website
npm install
cp .env.example .env.local     # then fill it in
npm run dev
```

Apply the files in `supabase/migrations/` in order, then add yourself as the first admin with [docs/ADMIN-SETUP.md](docs/ADMIN-SETUP.md). The site opens at <http://localhost:3000> and the panel at `/admin`.

`.env.example` explains every variable. The public pages need only the two `NEXT_PUBLIC_SUPABASE_` values and `R2_PUBLIC_URL`.

## Checks

| Workflow | Runs | Checks |
|---|---|---|
| Security | every push, weekly | types, lint, unit tests, admin guards, database rules, dependency advisories, leaked secrets, personal data in public pages, broken links |
| Responsive | pull requests | Chromium, Firefox and WebKit from 360 to 1920 px: layout, tap targets, focus, accessibility, screenshots |
| Lighthouse | pull requests | load time, layout shift and script size limits |
| Database backup | weekly | encrypted dump, row-count check, retention |

The jobs that build the site need repository secrets, so they skip Dependabot's pull requests.

```bash
npx tsc --noEmit -p .
npm run lint
node --test security/*.test.mjs
node security/db-rules.mjs      # replays the migrations on an in-memory Postgres
```

## More documentation

[Requirements](SRS.md) · [Technology choices](TECH_STACK.md) · [Security audit](security/REPORT.md) · [Performance](perf/report.md) · [Responsive report](qa/responsive-report.md) · [Backups](docs/BACKUP-RESTORE.md)

## Author

Built and maintained by [Md. Raja Mia Raj](https://github.com/mrrajamiaraj) for the NSU Games and Sports Club.

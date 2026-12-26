# Launch Night: running order

The countdown that stands in front of nsusc.org until the AGM, and the button that takes it away.
Everything is run from **Admin > Launch Control** (Super Admin only).

Deploying this changes nothing for visitors. The countdown appears only when a Super Admin presses
**Start the countdown**.

## Set up once

1. **Database**: run `supabase/migrations/0041_site_launch.sql`.
2. **Vercel > Settings > Environment Variables**, Production, then redeploy:
   - `PREVIEW_SECRET`: 32 or more random characters. Lets you look at the real site behind the countdown.
   - `SUPABASE_SERVICE_ROLE_KEY`: already there for the login. It also counts the open screens.
3. Open Launch Control. Pre-flight should show no red marks except the stage screen.

Optional: an Edge Config copy of the launch, so the site doesn't ask the database on each check.
The site works without it. To use it, set all of `EDGE_CONFIG`, `EDGE_CONFIG_ID` and
`VERCEL_API_TOKEN` (plus `VERCEL_TEAM_ID` if the project belongs to a team).

## Before the AGM

1. Set the date, the texts and the 10 seconds under **Settings**, and save.
2. Rehearse: open the rehearsal screen on the projector, then **Rehearse on stage screens**.
   Visitors never see a rehearsal.
3. Press **Start the countdown**. Every public page shows it within a few seconds.

While the countdown is up, search engines are told not to list the pages they visit. A day of that
is harmless; weeks of it can drop pages from Google. Start it as late as suits you.

## On the night

| When | Do |
|---|---|
| 1 hour before | On the projector computer: **Open stage screen**, click once for sound, press F. The corner says "Linked". |
| 30 min before | Launch Control: **Run checks**. Enter your authenticator code when you lift the cover, so it's fresh. |
| 10 min before | Lift and close the cover once more. A code lasts 15 minutes. Turn off sleep on both computers. |
| Zero | Every screen says **Stand by** and waits. Nothing happens by itself (unless "Launch by itself" is on). |
| Your moment | Lift the cover, **press and hold GO LIVE for 2 seconds**. All screens count down together and open the site. |
| Something's wrong | **ABORT**. Screens say "Hold on…" and go back to the countdown. GO LIVE is ready again. |
| Again | **Reset to countdown**, then GO LIVE. As many times as you like. |

## If something breaks

- **The internet drops on the admin's computer**: nothing changes by itself. Use Launch Control on a
  phone with mobile data (the same sign-in).
- **"Live connection" is red**: launch anyway. Screens ask every 5 seconds and join at the right number.

## Afterwards

The site launched in December 2026, and since then nothing checks for the countdown on public pages:
visitors always get the normal site, whatever is pressed in Launch Control. The countdown page itself
is still at `/launch`, and rehearsals and the stage view still work there.

To use the countdown again, bring back `lib/launch/gate.ts` and the older `middleware.ts` from the
history (`git log -- lib/launch/gate.ts`) and deploy, well before the day.

## How it works

- `supabase/migrations/0041_site_launch.sql`: one row holds the launch. Only database functions
  change it, on the database's clock, and each change is logged.
- `lib/launch/state.ts`: what that row means at a given moment, used by the site, the panel and
  the gate. The database has the same rule (`private.launch_mode`).
- `lib/launch/gate.ts` (removed after the launch): showed `/launch` in place of public pages.
- `components/launch/`: the countdown page. `components/admin/launch/`: the panel.
- Tests: `node security/db-rules.mjs` and `node --test security/launch.test.mjs`.

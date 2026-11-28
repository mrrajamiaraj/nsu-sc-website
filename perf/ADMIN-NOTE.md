# For the admin: how updates reach the site now

**Saving content now refreshes the site within seconds (on-demand revalidation).**

The public pages are now built ahead of time and served from Vercel's cache, so they load
almost instantly for visitors. When you save, add, reorder or delete anything in the admin
(events, squads, players, members, alumni, achievements, stories, partners, site settings,
registration), the site rebuilds the pages that show that content in the background.

- Reload the public page a few seconds after saving to see the change.
- Each page also refreshes on its own: events and the homepage every 5 minutes (so "live" and
  "upcoming" follow the date), everything else every hour.
- "Send congrats" and story claps update their counts the same way.

## Photos

New photo uploads are saved in several sizes, so phones download a small copy instead of the
full photo. For photos uploaded before this change, the smaller copies are made once with:

```
node scripts/image-variants.mjs            # dry run: shows what it would make
node scripts/image-variants.mjs --apply    # makes them
```

Then set `NEXT_PUBLIC_IMAGE_VARIANTS=1` in Vercel (Project > Settings > Environment Variables)
and redeploy. Until that variable is set, the site keeps using the full-size photos.

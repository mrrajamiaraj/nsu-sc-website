import type { Locator, Page } from "@playwright/test";
import { center, expect, hitArea, open, swipe, test } from "./fixtures";

// Every pop-up, drawer and sheet, used the way a thumb does, with animations on: it opens inside
// the screen, the page behind stays put, everything in it can be reached, and it closes with its
// button, a tap outside and Esc, giving focus back. Then the phone is turned with it open.

type Popup = {
  name: string;
  path: string;
  opener: (page: Page) => Locator;
  box?: string;
  close?: RegExp;
  closeRole?: "button" | "link";
  /** What to do first (open a section that holds the button). */
  before?: (page: Page) => Promise<void>;
  taps?: number;
  /** Only on screens this wide at most: wider ones show the content in the page. */
  below?: number;
  /** Fills the whole screen by design. */
  full?: boolean;
};
const button = (name: RegExp) => (page: Page) => page.getByRole("button", { name }).filter({ visible: true }).first();

const POPUPS: Popup[] = [
  { name: "header menu", path: "/about", opener: button(/^Menu$/), box: "#mobile-menu", close: /^Menu$/ },
  {
    name: "home: honour story",
    path: "/",
    opener: button(/^2026, Futsal/),
    close: /Close story/,
    below: 767,
    // The banners drop in once their row is on the screen.
    before: async (page) => {
      await center(page.locator("[aria-labelledby=fame-heading] .banner-sway").first());
      await page.evaluate(() => scrollBy({ top: 220, behavior: "instant" as ScrollBehavior }));
      await page.waitForTimeout(2200);
    },
  },
  { name: "events: calendar event", path: "/events", opener: button(/^NSU Chess & Carrom 2026/), close: /^Close$/, below: 767 },
  { name: "events: filters", path: "/events", opener: button(/^Filters/), close: /^Show \d+ event/, below: 767 },
  { name: "season: poster", path: "/events/ncc/2026", opener: button(/open the poster/), close: /Close photos/, full: true },
  { name: "season: gallery", path: "/events/ncc/2026", opener: button(/Open photo 1 of/), close: /Close photos/, full: true },
  {
    name: "teams: player",
    path: "/teams",
    // The first tap on a face shows the name, the second opens the card.
    opener: button(/Open the player card/),
    taps: 2,
    close: /Close profile/,
    before: async (page) => {
      // Phones: the squads are a list; the first one starts open.
      const row = page.locator("button[aria-expanded]").filter({ hasText: /^01/ }).filter({ visible: true }).first();
      if ((await row.count()) && (await row.getAttribute("aria-expanded")) !== "true") await row.tap();
      await page.waitForTimeout(600);
    },
  },
  { name: "squad: player", path: "/teams/football-men", opener: (page) => page.locator("button", { hasText: "MIRAJ" }).filter({ visible: true }).last(), close: /Close profile/ },
  { name: "squad: official", path: "/teams/football-men", opener: button(/^Eraj Chowdhury/), close: /Close the card/ },
  { name: "achievements: report", path: "/achievements", opener: (page) => page.locator("button").filter({ hasText: /best player/i }).filter({ visible: true }).last(), close: /^Trophy room$/, closeRole: "link", full: true },
  { name: "report: photo", path: "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026", opener: button(/Open the photo full screen/), close: /^Close/ },
  { name: "report: person", path: "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026", opener: button(/Open profile/), close: /Close profile/ },
  { name: "about: reel frame", path: "/about", opener: button(/^FRAME 02.*Open the projection/), close: /^Close$/ },
  // The first tap on a face shows the name, the second opens the card.
  { name: "about: panel card", path: "/about", opener: button(/^Abid Hasan Bhuiyan/), close: /Close the card/, taps: 2 },
  { name: "members: card", path: "/members", opener: (page) => page.locator("[data-slug]").filter({ visible: true }).first(), close: /Close the card/ },
  { name: "alumni: profile", path: "/alumni", opener: button(/^Sattajit Barua.*Open profile/), close: /Close profile/ },
  { name: "blog: photo", path: "/blog/mridul-futsal-league-bangladesh-2026", opener: button(/Open the photo full size/), close: /Close photo/, full: true },
  { name: "contact: photos", path: "/contact", opener: button(/Open the photo gallery/), close: /^Close$/ },
];

const box = (page: Page, p: Popup) => (p.box ? page.locator(p.box) : page.locator("[role=dialog]").last());
const tapOpen = async (opener: Locator, dialog: Locator, taps = 1) => {
  for (let i = 0; i < taps; i++) {
    // Its name is already showing (focus came back to it): the first tap opened the card.
    if (i > 0 && (await dialog.isVisible())) return;
    const r = (await opener.boundingBox())!;
    await opener.page().touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    await opener.page().waitForTimeout(i < taps - 1 ? 700 : 0);
  }
};
const settled = (page: Page) => page.waitForTimeout(900);

/** What a reader could not get to: controls outside the screen, or text cut by a box that doesn't scroll. */
const unreachable = (dialog: Locator) =>
  dialog.evaluate(async (root) => {
    const out: string[] = [];
    for (const el of root.querySelectorAll<HTMLElement>("a[href], button, h1, h2, h3, p, input")) {
      if (!el.getClientRects().length || el.closest("[aria-hidden=true], .sr-only") || getComputedStyle(el).visibility === "hidden") continue;
      el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" as ScrollBehavior });
      await new Promise((r) => setTimeout(r, 15));
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + Math.min(r.height / 2, 20);
      if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) out.push(`can't reach ${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40)}" at ${Math.round(x)},${Math.round(y)}`);
    }
    return out;
  });

for (const p of POPUPS) {
  test.describe(p.name, () => {
    test("opens, scrolls, closes and gives focus back", async ({ page, problems }) => {
      const { width, height } = page.viewportSize()!;
      test.skip(p.below !== undefined && width > p.below, "shown in the page itself on wide screens");
      await open(page, p.path);
      await p.before?.(page);
      const opener = p.opener(page);
      const dialog = box(page, p);
      const start = async () => {
        await center(opener);
        await tapOpen(opener, dialog, p.taps);
        await expect(dialog).toBeVisible({ timeout: 6000 });
        await settled(page);
      };
      await start();
      const before = await page.evaluate(() => scrollY);

      // Where it comes to rest: a drawer still sliding in on a slow machine isn't off the screen.
      let r = (await dialog.boundingBox())!;
      for (let i = 0; i < 20; i++) {
        await page.waitForTimeout(150);
        const now = (await dialog.boundingBox())!;
        const still = Math.abs(now.x - r.x) + Math.abs(now.y - r.y) < 0.5;
        r = now;
        if (still) break;
      }
      const outsideScreen = await dialog.evaluate((el) => ({ taller: el.getBoundingClientRect().top < -1, scrolls: el.scrollHeight > el.clientHeight + 1 }));
      if (r.x < -1 || r.x + r.width > width + 1) problems.push(`runs off the side: ${Math.round(r.x)}..${Math.round(r.x + r.width)}`);
      if (outsideScreen.taller) problems.push("its top is above the screen");

      // The page behind.
      const locked = await page.evaluate(() => [document.documentElement, document.body].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowY)) || document.body.style.position === "fixed");
      if (!locked) problems.push("the page behind can scroll");
      await swipe(page, { x: width / 2, y: height * 0.7 }, { y: -height * 0.4 });
      await swipe(page, { x: 8, y: height * 0.4 }, { y: -height * 0.3 });
      const moved = Math.abs((await page.evaluate(() => scrollY)) - before);
      if (moved > 2) problems.push(`a swipe moved the page behind by ${Math.round(moved)}px`);

      problems.push(...(await unreachable(dialog)));

      const small = await dialog.locator("button:visible, a[href]:visible").evaluateAll((els) =>
        els.flatMap((el) => {
          const b = el.getBoundingClientRect();
          const a = getComputedStyle(el, "::after");
          const own = a.content !== "none" && a.position === "absolute";
          const w = own ? Math.max(b.width, parseFloat(a.width) || 0) : b.width;
          const h = own ? Math.max(b.height, parseFloat(a.height) || 0) : b.height;
          const inline = el.tagName === "A" && getComputedStyle(el).display === "inline";
          return !inline && !el.closest("[aria-hidden=true]") && (w < 43.5 || h < 43.5) ? [`${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)} is ${Math.round(w)}×${Math.round(h)}`] : [];
        }),
      );
      problems.push(...new Set(small.map((s) => `tap target: ${s}`)));

      const focusBack = async (how: string) => {
        await expect(dialog, `closes with ${how}`).toBeHidden({ timeout: 4000 });
        await page.waitForTimeout(700);
        const back = await opener.evaluate((el) => el === document.activeElement || el.contains(document.activeElement)).catch(() => false);
        if (!back) problems.push(`focus isn't back on its button after ${how} (it is on ${await page.evaluate(() => document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName)})`);
        const left = await page.evaluate(() => [document.documentElement, document.body].some((e) => e.style.overflow === "hidden"));
        if (left) problems.push(`the page stays locked after ${how}`);
      };

      const inDialog = dialog.getByRole(p.closeRole ?? "button", { name: p.close }).filter({ visible: true }).first();
      const closer = p.box ? page.getByRole("button", { name: p.close }).filter({ visible: true }).first() : inDialog;
      const at = (await closer.boundingBox())!;
      const middle = { x: at.x + at.width / 2, y: at.y + at.height / 2 };
      const onTop = await closer.evaluate((el, m) => el.contains(document.elementFromPoint(m.x, m.y)), middle);
      if (!onTop) problems.push(`its close button can't be tapped at ${Math.round(middle.x)},${Math.round(middle.y)}`);
      await page.touchscreen.tap(middle.x, middle.y);
      await focusBack("its button");
      const y = await page.evaluate(() => scrollY);
      if (Math.abs(y - before) > 2) problems.push(`the page jumped by ${Math.round(y - before)}px on closing`);

      await start();
      await page.keyboard.press("Escape");
      await focusBack("Esc");

      if (!p.full) {
        await start();
        const b = (await dialog.boundingBox())!;
        // A strip of the page beside, above or under the pop-up; the card pop-up covers the
        // screen, and its backdrop is the space around the card.
        const free = [
          { x: width / 2, y: b.y / 2 },
          { x: b.x / 2, y: height / 2 },
          { x: width / 2, y: (b.y + b.height + height) / 2 },
          { x: 5, y: height - 5 },
        ];
        const spots = await page.evaluate(
          ({ free, sel }) =>
            free.map((s) => {
              const top = document.elementFromPoint(s.x, s.y);
              const dialogs = Array.from(document.querySelectorAll(sel));
              return !top || Boolean(top.closest("header")) || dialogs.some((d) => d.contains(top) && !top.matches("[aria-hidden=true]"));
            }),
          { free, sel: p.box ?? "[role=dialog]" },
        );
        const i = spots.findIndex((taken) => !taken);
        if (i < 0) return; // it covers this whole screen: nothing outside to tap
        const spot = free[i];
        await page.touchscreen.tap(spot.x, spot.y);
        // As with sliding in, above: a slow machine needs longer than the animation's own 0.42s.
        const closed = await dialog.waitFor({ state: "hidden", timeout: 4000 }).then(() => true, () => false);
        if (!closed) problems.push(`a tap outside (${Math.round(spot.x)},${Math.round(spot.y)}) doesn't close it`);
        // Under the menu the page itself is tapped, and focus goes where the finger went.
        else if (!p.box) await focusBack("a tap outside");
      }
    });

    // Android's Back button and Esc both reach a page as the browser's "close" signal. Here the site
    // never sees the key, so only that signal can close the pop-up. Pressing the real button was
    // done by hand in Chrome on an Android emulator (qa/phone-report.md).
    test("closes with the phone's Back button", async ({ page, problems }) => {
      test.skip(p.below !== undefined && page.viewportSize()!.width > p.below, "shown in the page itself on wide screens");
      await page.addInitScript(() => addEventListener("keydown", (e) => e.stopImmediatePropagation(), true));
      await open(page, p.path);
      test.skip(!(await page.evaluate(() => "CloseWatcher" in window)), "this browser has no close signal");
      await p.before?.(page);
      const opener = p.opener(page);
      const dialog = box(page, p);
      await center(opener);
      await tapOpen(opener, dialog, p.taps);
      await expect(dialog).toBeVisible({ timeout: 6000 });
      await settled(page);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden({ timeout: 4000 });
      await page.waitForTimeout(700);
      if (new URL(page.url()).pathname !== p.path) problems.push(`it left the page, to ${new URL(page.url()).pathname}`);
      if (await page.evaluate(() => [document.documentElement, document.body].some((e) => e.style.overflow === "hidden"))) problems.push("the page stays locked");
      if (!(await opener.evaluate((el) => el === document.activeElement || el.contains(document.activeElement)))) problems.push("focus isn't back on its button");
    });

    test("survives turning the phone", async ({ page, problems }) => {
      const { width, height } = page.viewportSize()!;
      test.skip(width > height, "starts upright");
      await open(page, p.path);
      await p.before?.(page);
      const opener = p.opener(page);
      await center(opener);
      const dialog = box(page, p);
      await tapOpen(opener, dialog, p.taps);
      await expect(dialog).toBeVisible({ timeout: 6000 });
      await settled(page);
      for (const size of [{ width: height, height: width }, { width, height }]) {
        await page.setViewportSize(size);
        await page.waitForTimeout(700);
        const way = size.width > size.height ? "on its side" : "upright again";
        // Past 767px some of these are part of the page, not a pop-up.
        if (!(await dialog.isVisible())) {
          if (p.below === undefined || size.width <= p.below) problems.push(`gone ${way}`);
          const stuck = await page.evaluate(() => [document.documentElement, document.body].some((e) => e.style.overflow === "hidden"));
          if (stuck) problems.push(`gone ${way}, and the page is still locked`);
          continue;
        }
        const closer = p.box ? page.getByRole("button", { name: p.close }).filter({ visible: true }).first() : dialog.getByRole(p.closeRole ?? "button", { name: p.close }).filter({ visible: true }).first();
        const ok = await closer.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
        }).catch(() => false);
        if (!ok) problems.push(`its close button can't be reached ${way}`);
        problems.push(...(await unreachable(dialog)).map((x) => `${way}: ${x}`));
      }
      const wide = await page.evaluate(() => document.scrollingElement!.scrollWidth - innerWidth);
      if (wide > 1) problems.push(`the page is ${wide}px too wide after turning`);
    });
  });
}

test("header menu: every link goes to its page", async ({ page, problems }) => {
  await open(page, "/");
  for (const label of ["Events", "Teams", "Achievements", "About", "Alumni", "Members", "Blog", "Contact", "Home"]) {
    await page.getByRole("button", { name: "Menu", exact: true }).tap();
    const link = page.locator("#mobile-menu").getByRole("link", { name: label, exact: true });
    const size = await hitArea(link);
    if (size.h < 43.5) problems.push(`${label} is ${size.h}px tall`);
    await link.scrollIntoViewIfNeeded();
    await link.tap();
    await page.waitForURL((url) => url.pathname === (label === "Home" ? "/" : `/${label.toLowerCase()}`), { timeout: 20_000 }).catch(() => problems.push(`${label} didn't open`));
    await expect(page.locator("#mobile-menu")).toBeHidden();
    if (await page.evaluate(() => document.documentElement.style.overflow === "hidden")) problems.push(`the page is locked after going to ${label}`);
  }
});

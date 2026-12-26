import { expect, test as base, type Locator, type Page } from "@playwright/test";
import { guardWrites } from "../site.mjs";

// Every test runs with writes stopped: the local site reads the production database, so the
// congrats counters get a made-up answer and any other write is refused (qa/site.mjs).
export const test = base.extend<{ guard: string[]; problems: string[] }>({
  guard: [
    async ({ context }, use) => {
      const blocked: string[] = [];
      await guardWrites(context, blocked);
      await use(blocked);
    },
    { auto: true },
  ],
  /** Collects what is wrong, so one run names every problem instead of the first. */
  problems: async ({}, use) => {
    const list: string[] = [];
    await use(list);
    expect(list).toEqual([]);
  },
});
export { expect };

export async function open(page: Page, route: string) {
  await page.goto(route, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForTimeout(800);
}

/** Puts an element in the middle of the screen (sections above it change height as they load). */
export async function center(target: Locator) {
  let last = NaN;
  for (let i = 0; i < 12; i++) {
    const top = await target.evaluate((el) => {
      el.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
      return Math.round(el.getBoundingClientRect().top);
    });
    await target.page().waitForTimeout(200);
    const now = await target.evaluate((el) => Math.round(el.getBoundingClientRect().top));
    if (i > 0 && Math.abs(now - top) < 2 && Math.abs(now - last) < 2) return;
    last = now;
  }
}

/** A finger drag (Chromium only: Playwright can't scroll by touch in WebKit). Returns false where it can't. */
export async function swipe(page: Page, from: { x: number; y: number }, by: { x?: number; y?: number }) {
  if (page.context().browser()?.browserType().name() !== "chromium") return false;
  // Real touch events, so touch-action, scroll locks and the site's own handlers all take part.
  const cdp = await page.context().newCDPSession(page);
  const at = (type: string, k?: number) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: k === undefined ? [] : [{ x: from.x + (by.x ?? 0) * k, y: from.y + (by.y ?? 0) * k }] } as never);
  await at("touchStart", 0);
  for (let i = 1; i <= 12; i++) {
    await at("touchMove", i / 12);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(120); // the finger rests before it lifts, so there is no fling
  await at("touchEnd");
  await cdp.detach();
  await page.waitForTimeout(350);
  return true;
}

/** The size a finger gets: the box, or its invisible ::after hit area. */
export const hitArea = (target: Locator) =>
  target.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const a = getComputedStyle(el, "::after");
    const own = a.content !== "none" && a.position === "absolute";
    return { w: Math.round(own ? Math.max(r.width, parseFloat(a.width) || 0) : r.width), h: Math.round(own ? Math.max(r.height, parseFloat(a.height) || 0) : r.height) };
  });

import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import type { PostgrestSingleResponse } from "@supabase/supabase-js";
import { CORE, SIGNED_OUT, TAP_EXEMPT } from "../site.mjs";
import { expect, open, test } from "./fixtures";
import { ask, read } from "../../lib/data/read";
import { statusToday } from "../../lib/events";
import type { Event } from "../../lib/types";

// Every page (qa/site.mjs), in every page project (browser and size, device presets): no sideways
// scroll, no clipped or overlapping text, 44px tap targets on touch, no serious axe issues,
// a visible focus ring on every Tab stop, and (tagged @visual) a full-page screenshot.
// The signed-out admin pages are only looked at: no test submits their forms.
const ROUTES: string[] = [...CORE, ...SIGNED_OUT];

/** Loads everything a full-page screenshot shows: the site skips drawing sections off the screen. */
async function drawWholePage(page: Page) {
  await page.addStyleTag({ content: "*, ::before, ::after { content-visibility: visible !important }" });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((top) => scrollTo({ top, behavior: "instant" as ScrollBehavior }), y);
    await page.waitForTimeout(80);
  }
  // A photo in a part that is never shown (another tab, a closed row) doesn't load at all.
  await page.evaluate(() => Promise.all(Array.from(document.images, (i) => Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]))));
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }));
  await page.waitForTimeout(600);
}

for (const route of ROUTES) {
  test.describe(route, () => {
    test("no horizontal scroll", async ({ page }) => {
      await open(page, route);
      const { sw, vw } = await page.evaluate(() => ({ sw: document.scrollingElement!.scrollWidth, vw: document.documentElement.clientWidth })); // innerWidth grows with a page that is too wide
      expect(sw, `page is ${sw - vw}px wider than the viewport`).toBeLessThanOrEqual(vw);
    });

    test("no clipped or overlapping text", async ({ page }) => {
      await open(page, route);
      const problems = await page.evaluate(() => {
        const out: string[] = [];
        const visible = (el: Element) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.opacity !== "0" && !el.closest("[aria-hidden=true], .sr-only");
        };
        const items = Array.from(document.querySelectorAll("h1, h2, h3, button, a.inline-flex, [data-nameplate]")).filter(visible);
        // Clipped text: a visible text run that reaches outside a box that hides its overflow.
        for (const el of items) {
          const s = getComputedStyle(el);
          if (!/(hidden|clip)/.test(s.overflowX) || s.textOverflow === "ellipsis" || /line-clamp|truncate/.test((el as HTMLElement).className)) continue;
          const box = el.getBoundingClientRect();
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const parent = n.parentElement;
            if (!n.textContent?.trim() || !parent || parent.closest(".sr-only, [aria-hidden=true]")) continue;
            const ps = getComputedStyle(parent);
            if (/line-clamp|truncate/.test(parent.className) || ps.textOverflow === "ellipsis" || ps.overflow !== "visible") continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            const r = range.getBoundingClientRect();
            if (r.width && (r.right > box.right + 2 || r.left < box.left - 2)) {
              out.push(`clipped: ${el.tagName} "${n.textContent.trim().slice(0, 40)}"`);
              break;
            }
          }
        }
        // Headings that overlap each other (not nested, both visible on screen).
        const heads = items.filter((el) => /^H[1-3]$/.test(el.tagName));
        for (let i = 0; i < heads.length; i++)
          for (let j = i + 1; j < heads.length; j++) {
            const a = heads[i].getBoundingClientRect();
            const b = heads[j].getBoundingClientRect();
            if (heads[i].contains(heads[j]) || heads[j].contains(heads[i])) continue;
            const overlap = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
            if (overlap > 40) out.push(`overlap: "${heads[i].textContent!.trim().slice(0, 30)}" × "${heads[j].textContent!.trim().slice(0, 30)}"`);
          }
        return out;
      });
      expect(problems).toEqual([]);
    });

    test("tap targets are at least 44px on touch", async ({ page }, info) => {
      // Only where a touch screen is emulated (Firefox can't, and a narrow Firefox window is a mouse user).
      test.skip(!info.project.metadata.touch || !info.project.use.hasTouch, "touch projects only");
      await open(page, route);
      const small = await page.evaluate((exempt) => {
        const out: string[] = [];
        for (const el of Array.from(document.querySelectorAll("a[href], button, [role=button], input:not([type=hidden]), select, textarea, summary"))) {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          if (!r.width || !r.height || s.visibility === "hidden" || el.closest("[aria-hidden=true]") || el.matches(exempt)) continue;
          // Visually hidden (a skip link that only shows on keyboard focus): there is nothing to tap.
          if (s.position === "absolute" && (/^rect\(0px[, ]+0px[, ]+0px[, ]+0px\)$/.test(s.clip) || s.clipPath === "inset(50%)")) continue;
          // Below the fold elements may still be in their entrance animation.
          if (r.top > window.innerHeight * 3) continue;
          if (el.tagName === "A" && s.display === "inline" && /^(P|LI|SPAN|DD|TD|FIGCAPTION)$/.test(el.parentElement?.tagName ?? "")) continue;
          const after = getComputedStyle(el, "::after");
          const w = after.content !== "none" && after.position === "absolute" ? Math.max(r.width, parseFloat(after.width) || 0) : r.width;
          const h = after.content !== "none" && after.position === "absolute" ? Math.max(r.height, parseFloat(after.height) || 0) : r.height;
          const label = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} "${(el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 30)}" ${Math.round(w)}×${Math.round(h)}`;
          if (w < 44 || h < 44) out.push(label);
        }
        return out;
      }, TAP_EXEMPT);
      expect(small).toEqual([]);
    });

    test("no serious or critical accessibility issues", async ({ page }) => {
      await open(page, route);
      const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
      const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      // Name the elements, so a failure can be fixed without running the suite by hand.
      expect(bad.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.html.replace(/\s+/g, " ").slice(0, 220)}`))).toEqual([]);
    });

    test("keyboard: every Tab stop shows a focus ring", async ({ page, browserName }, info) => {
      test.skip(info.project.metadata.touch === true, "desktop keyboards");
      test.skip(browserName === "webkit", "Safari only tabs to links with the Option key");
      await open(page, route);
      const missing: string[] = [];
      for (let i = 0; i < 15; i++) {
        await page.keyboard.press("Tab");
        const r = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const s = getComputedStyle(el);
          const ring = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
          const shadow = s.boxShadow !== "none";
          const underline = s.textDecorationLine.includes("underline");
          return { label: `${el.tagName.toLowerCase()} "${(el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 30)}"`, ok: ring || shadow || underline };
        });
        if (r && !r.ok) missing.push(r.label);
      }
      expect(missing).toEqual([]);
    });

    test("full-page screenshot @visual", async ({ page }, info) => {
      test.skip(!info.project.metadata.visual, "three projects are photographed (playwright.config.ts)");
      // Home and Blog print the date, and Home what happened on this day.
      await page.clock.setFixedTime(new Date("2026-12-26T12:00:00+06:00"));
      await open(page, route);
      await drawWholePage(page);
      await expect(page).toHaveScreenshot(`${route === "/" ? "home" : route.slice(1).replace(/\//g, "_")}.png`, {
        fullPage: true,
        timeout: 60_000,
        // The clock, the countdown and the weather change by themselves.
        mask: [page.locator("[class*=clock_box]"), page.locator("#matchday time"), page.locator("[data-weather]")],
      });
    });
  });
}

// These projects run with reduced motion. The server can't know that, so the page starts in the pose
// an animation would begin from: nothing may stay in it (tilted flat, squeezed to nothing, clipped away).
const ONE_OF_EACH = "one phone, one iPhone and one laptop are enough (playwright.config.ts)";
for (const route of ["/about", "/contact", "/events"]) {
  test(`reduced motion leaves nothing half-animated: ${route}`, async ({ page }, info) => {
    test.skip(!info.project.metadata.visual, ONE_OF_EACH);
    await open(page, route);
    const stuck = await page.evaluate(async () => {
      const found = new Set<string>();
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
        scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
        await new Promise((r) => setTimeout(r, 450));
        // Motion elements carry their pose in their own style.
        for (const el of document.querySelectorAll<HTMLElement>("main [style*='transform'], main [style*='clip-path']")) {
          const r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight * 0.75) continue;
          const pose = /rotateX\(-?[1-9][\d.]*deg\)|scale[XY]?\(0\)/.exec(el.style.transform)?.[0] ?? /inset\(0(px)? 100% 0(px)? 0(px)?\)/.exec(el.style.clipPath)?.[0];
          if (pose) found.add(`${el.tagName} "${(el.textContent ?? "").trim().slice(0, 40)}" ${pose}`);
        }
      }
      return [...found];
    });
    expect(stuck).toEqual([]);
  });
}

test("reduced motion: the clock on Home shows the time, without its intro", async ({ page }, info) => {
  test.skip(!info.project.metadata.visual, ONE_OF_EACH);
  await page.goto("/", { waitUntil: "load" });
  const hand = page.locator("[class*=clock_minute]").first();
  await hand.scrollIntoViewIfNeeded();
  await page.waitForTimeout(3000); // time for the intro to start, and for the clock to leave the server's time
  expect(await page.evaluate(() => sessionStorage.getItem("nsusc-clock-intro")), "the intro played").toBeNull();
  // Dhaka is a whole number of hours from UTC, so the minutes are the same. They may turn over meanwhile.
  const late = await hand.evaluate((el) => (new Date().getUTCMinutes() - Math.floor(Number(/rotate\(([\d.]+)deg\)/.exec((el as HTMLElement).style.transform)?.[1]) / 6 + 0.01) + 60) % 60);
  expect([0, 1], `the minute hand is ${late} minutes behind`).toContain(late);
});

// Overlays: open, Esc closes, focus stays inside while open.
test("event gallery lightbox traps focus and closes on Esc", async ({ page }) => {
  await open(page, "/events/ncc/2026");
  await page.getByRole("button", { name: /Open photo 1/ }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest("[role=dialog]")))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

// An event stays "Upcoming" in the dashboard until somebody changes it; its dates decide first.
test("an event's status follows its dates", () => {
  const on = (event: Partial<Event>, today: string) => statusToday({ status: "Upcoming", date: null, endDate: null, yearOnly: false, ...event } as Event, today);
  const cup = { date: "2026-03-10", endDate: "2026-03-12" };
  expect(on(cup, "2026-03-09")).toBe("Upcoming");
  expect(on(cup, "2026-03-10")).toBe("Running");
  expect(on(cup, "2026-03-12")).toBe("Running");
  expect(on(cup, "2026-03-13")).toBe("Finished");
  expect(on({ date: "2026-03-10" }, "2026-03-11")).toBe("Finished");
  expect(on({ ...cup, status: "Finished" }, "2026-03-09")).toBe("Finished");
  expect(on({ date: "2026-01-01", yearOnly: true }, "2026-12-31")).toBe("Upcoming");
  expect(on({ date: "2026-01-01", yearOnly: true }, "2027-01-01")).toBe("Finished");
  expect(on({}, "2026-03-09")).toBe("Upcoming");
});

// A failed database read once emptied the home page: it was taken for "no events" and cached.
test("a failed database read is an error, never an empty answer", async () => {
  type Answer = PostgrestSingleResponse<string[]>;
  const failed = (status: number, code = "") => ({ data: null, error: { code, message: "no answer" }, status }) as unknown as Answer;
  const good = { data: ["cup"], error: null, status: 200 } as unknown as Answer;
  const answers = (...list: Answer[]) => {
    const calls = { count: 0, run: async () => list[Math.min(calls.count++, list.length - 1)] };
    return calls;
  };
  // Busy: asked again, then it gives up loudly.
  const busy = answers(failed(504), failed(500), good);
  expect(await read(busy.run, [0, 0])).toEqual(["cup"]);
  const down = answers(failed(504));
  await expect(read(down.run, [0, 0])).rejects.toThrow("Database read failed");
  expect(down.count).toBe(3);
  // Lost connection (the client has already tried again by itself) and a refusal: no more tries.
  for (const status of [0, 401]) {
    const lost = answers(failed(status));
    await expect(read(lost.run, [0, 0])).rejects.toThrow("Database read failed");
    expect(lost.count).toBe(1);
  }
  // A table that isn't there yet is an answer for the readers that ask for it.
  expect((await ask(answers(failed(404, "PGRST205")).run)).error?.code).toBe("PGRST205");
  await expect(read(answers(failed(404, "PGRST205")).run)).rejects.toThrow("PGRST205");
});

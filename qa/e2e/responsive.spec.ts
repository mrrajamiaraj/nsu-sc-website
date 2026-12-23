import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Every public route, in every project (browser × viewport, device presets): no sideways
// scroll, no clipped or overlapping text, 44px tap targets on touch, no serious axe issues,
// a visible focus ring on every Tab stop, and (tagged @visual) a full-page screenshot.

export const ROUTES = [
  "/",
  "/events",
  "/events/ncc/2026",
  "/events/ncc/2019",
  "/teams",
  "/teams/football-men",
  "/achievements",
  "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026",
  "/about",
  "/alumni",
  "/members",
  "/blog",
  "/blog/mridul-futsal-league-bangladesh-2026",
  "/contact",
];

// Tap-target exceptions, with the reason (WCAG 2.5.8 allows inline targets in a sentence).
const TAP_EXEMPT = [
  "input#contact-", // the contact form is a sentence; its blanks sit in the text
  "button#contact-topic",
  "input#u-", // the alumni update form, also a sentence
  "select#u-",
];
// Controls whose place carries their meaning, so a bigger hit area would cover the next one:
// - the alumni relay track (each panel's width is its term); the arrows and the strip below it
//   are the large-target way to pick a panel
// - the event dots on the homepage clock (one day or month apart, 24px each); "Full season
//   calendar" under the clock lists the same events
const TAP_EXEMPT_SELECTOR = "[data-relay-leg], [data-clock-pip]";

async function open(page: Page, route: string) {
  await page.goto(route, { waitUntil: "load" });
  // Let fonts and late layout settle (data that loads after paint: the player deck).
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
}

for (const route of ROUTES) {
  test.describe(route, () => {
    test("no horizontal scroll", async ({ page }) => {
      await open(page, route);
      const { sw, vw } = await page.evaluate(() => ({ sw: document.scrollingElement!.scrollWidth, vw: window.innerWidth }));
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
      const small = await page.evaluate(({ exempt, exemptSel }) => {
        const out: string[] = [];
        for (const el of Array.from(document.querySelectorAll("a[href], button, [role=button], input:not([type=hidden]), select, textarea, summary"))) {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          if (!r.width || !r.height || s.visibility === "hidden" || el.closest("[aria-hidden=true]") || el.matches(exemptSel)) continue;
          // Below the fold elements may still be in their entrance animation.
          if (r.top > window.innerHeight * 3) continue;
          if (el.tagName === "A" && s.display === "inline" && /^(P|LI|SPAN|DD|TD|FIGCAPTION)$/.test(el.parentElement?.tagName ?? "")) continue;
          const after = getComputedStyle(el, "::after");
          const w = after.content !== "none" && after.position === "absolute" ? Math.max(r.width, parseFloat(after.width) || 0) : r.width;
          const h = after.content !== "none" && after.position === "absolute" ? Math.max(r.height, parseFloat(after.height) || 0) : r.height;
          const label = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} "${(el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 30)}" ${Math.round(w)}×${Math.round(h)}`;
          if ((w < 44 || h < 44) && !exempt.some((x: string) => label.startsWith(x))) out.push(label);
        }
        return out;
      }, { exempt: TAP_EXEMPT, exemptSel: TAP_EXEMPT_SELECTOR });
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

    test("full-page screenshot @visual", async ({ page }) => {
      await open(page, route);
      await expect(page).toHaveScreenshot(`${route === "/" ? "home" : route.slice(1).replace(/\//g, "_")}.png`, { fullPage: true });
    });
  });
}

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

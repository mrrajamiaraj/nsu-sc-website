// Responsive audit: every route at every width, in Chromium, Firefox and WebKit.
// For each page it records whether the page scrolls sideways, which elements stick out past
// the viewport (with no clipping ancestor), tap targets under 44px on touch widths, and
// inputs under 16px (iOS zooms on focus). Writes qa/results/audit.json and prints a summary.
//
//   node qa/audit.mjs [--base http://localhost:3000] [--browsers chromium,firefox,webkit] [--widths 320,390] [--routes /,/teams]

import { chromium, firefox, webkit } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const BASE = arg("base", "http://localhost:3000");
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
export const WIDTHS = [320, 360, 375, 390, 412, 414, 480, 600, 768, 820, 912, 1024, 1180, 1280, 1366, 1440, 1536, 1920, 2560];
const routes = arg("routes", "") ? arg("routes").split(",") : ROUTES;
const widths = arg("widths", "") ? arg("widths").split(",").map(Number) : WIDTHS;
const engines = { chromium, firefox, webkit };
const browsers = arg("browsers", "chromium").split(",");

// Runs in the page.
function inspect(touch) {
  const vw = document.documentElement.clientWidth;
  const sw = document.scrollingElement.scrollWidth;
  const clips = (el) => {
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (/(hidden|clip|auto|scroll)/.test(s.overflowX) || s.position === "fixed") return true;
    }
    return false;
  };
  const name = (el) => {
    const id = el.id ? `#${el.id}` : "";
    const cls = typeof el.className === "string" ? `.${el.className.trim().split(/\s+/).slice(0, 3).join(".")}` : "";
    const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `${el.tagName.toLowerCase()}${id}${cls === "." ? "" : cls}${text ? ` "${text}"` : ""}`;
  };
  const over = [];
  if (sw > vw + 1) {
    for (const el of document.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.right <= vw + 1) continue;
      const st = getComputedStyle(el);
      if (st.visibility === "hidden" || st.display === "none" || st.position === "fixed") continue;
      if (clips(el)) continue;
      over.push({ el: name(el), right: Math.round(r.right) });
      if (over.length > 400) break;
    }
  }
  // Keep only the outermost offenders.
  const top = over.filter((o, i) => !over.slice(0, i).some((p) => p.el === o.el)).slice(0, 6);

  const small = [];
  if (touch) {
    for (const el of document.querySelectorAll("a[href], button, [role=button], input:not([type=hidden]), select, textarea, summary")) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const st = getComputedStyle(el);
      if (st.visibility === "hidden" || st.display === "none" || el.closest("[aria-hidden=true]")) continue;
      // Inline text links inside a sentence are exempt (WCAG 2.5.8 inline exception).
      if (el.tagName === "A" && st.display === "inline" && el.parentElement && /^(P|LI|SPAN|DD|TD)$/.test(el.parentElement.tagName)) continue;
      // An invisible ::after hit area (the .tap-44 rule in globals.css) counts.
      const after = getComputedStyle(el, "::after");
      const hit = after.content !== "none" && after.position === "absolute" ? { w: Math.max(r.width, parseFloat(after.width) || 0), h: Math.max(r.height, parseFloat(after.height) || 0) } : { w: r.width, h: r.height };
      if (hit.w < 44 || hit.h < 44) small.push(`${name(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
  }
  const inputs = [];
  for (const el of document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea")) {
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 16) inputs.push(`${name(el)} ${fs}px`);
  }
  // position: sticky stops working under an ancestor that scrolls or hides overflow
  // (clip is fine). Safari is strictest about it.
  const stickyBroken = [];
  for (const el of document.querySelectorAll("*")) {
    if (getComputedStyle(el).position !== "sticky") continue;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (/(hidden|auto|scroll)/.test(s.overflowY) || /(hidden|auto|scroll)/.test(s.overflowX)) {
        stickyBroken.push(name(el));
        break;
      }
    }
  }
  return { vw, sw, overflow: sw > vw + 1, over: top, small: small.slice(0, 12), smallCount: small.length, inputs, stickyBroken };
}

const results = [];
for (const b of browsers) {
  const browser = await engines[b].launch();
  for (const width of widths) {
    const touch = width < 1024;
    const context = await browser.newContext({
      viewport: { width, height: width < 768 ? 800 : width < 1366 ? 1024 : 900 },
      reducedMotion: "reduce",
      hasTouch: touch && b !== "firefox",
      isMobile: touch && b === "chromium",
    });
    const page = await context.newPage();
    for (const route of routes) {
      try {
        await page.goto(BASE + route, { waitUntil: "load", timeout: 120000 });
        await page.waitForTimeout(1200);
        const r = await page.evaluate(inspect, touch);
        results.push({ browser: b, width, route, ...r });
        const flag = r.overflow ? `OVERFLOW ${r.sw}>${r.vw} ${r.over.map((o) => o.el).join(" | ")}` : "ok";
        console.log(`${b.padEnd(8)} ${String(width).padStart(4)} ${route.padEnd(70)} ${flag}${r.inputs.length ? ` inputs<16: ${r.inputs.length}` : ""}${touch ? ` small:${r.smallCount}` : ""}${r.stickyBroken.length ? ` STICKY-BROKEN: ${r.stickyBroken.join(" | ")}` : ""}`);
      } catch (e) {
        results.push({ browser: b, width, route, error: String(e).slice(0, 200) });
        console.log(`${b} ${width} ${route} ERROR ${String(e).slice(0, 120)}`);
      }
    }
    await context.close();
  }
  await browser.close();
}
mkdirSync("qa/results", { recursive: true });
const out = `qa/results/audit-${browsers.join("-")}.json`;
writeFileSync(out, JSON.stringify(results, null, 1));
console.log(`\n${results.filter((r) => r.overflow).length} overflowing pages of ${results.length}. Saved ${out}`);

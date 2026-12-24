// Responsive audit: every page at every size, in Chromium, Firefox and WebKit, on a running
// production build. For each page it scrolls to the bottom like a reader and records sideways
// scroll, text that is cut off, clipped, too small or never fades in, tap targets under 44px or
// lying under something else, inputs under 16px (iOS zooms on focus), missing, stretched, blurry
// or oversized photos, layout shift, and console, network and CSP errors.
// Writes qa/results/audit-<name>.json and prints what it found, grouped by cause.
//
//   node qa/audit.mjs                                  the 19 widths, every page, Chromium
//   node qa/audit.mjs --browsers chromium,webkit,firefox
//   --sizes phones|portrait|landscape|bars|webkit|firefox|360x640,390x844   (sets are in qa/site.mjs)
//   --routes core|all|/,/teams      --theme light      --motion on (animations are off by default)
//   --lite                          Data Saver / 2 GB phones: html[data-lite]
//   --text 130                      the phone's "large text": root font size in percent
//   --sweep                         one load per page, then every width from 320 to 1024
//   --shots <folder>                each page as a strip of screens       --exe <path>   another Chrome (old versions)
//   --pretend samsung18|ios15       without the CSS features those browsers lack (see qa/site.mjs)
//   --jobs 6 --name <file name> --base http://localhost:3000

import { chromium, firefox, webkit } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { inspect } from "./inspect.mjs";
import { ALL, CORE, TAP_EXEMPT, cachePhotos, guardWrites, parseSizes, pretend } from "./site.mjs";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith("--") ? true : v;
};
const BASE = arg("base", "http://localhost:3000");
const pages = arg("routes", arg("sizes") ? "all" : "core");
const routes = pages === "all" ? ALL : pages === "core" ? CORE : pages.split(",");
const sizes = parseSizes(arg("sizes", arg("widths", "widths")));
const browsers = arg("browsers", "chromium").split(",");
const motion = arg("motion", "off") === "on";
const theme = arg("theme", "dark");
const lite = Boolean(arg("lite", false));
const text = Number(arg("text", 100));
const sweep = Boolean(arg("sweep", false));
const shots = arg("shots", "");
const exe = arg("exe", "");
const old = arg("pretend", "");
const jobs = Number(arg("jobs", 6));
const label = arg("name", [browsers.join("-"), motion && "motion", theme === "light" && "light", lite && "lite", text !== 100 && `text${text}`, sweep && "sweep", old].filter(Boolean).join("-"));
if (shots) mkdirSync(shots, { recursive: true });

const engines = { chromium, firefox, webkit };
const short = (route) => (route === "/" ? "home" : route.slice(1).replace(/\//g, "_").slice(0, 40));
// Things a local build can't have: Vercel's own script, and the test asking for a page that isn't there.
const EXPECTED = /_vercel\/|speed-insights/;

async function open(browser, engine, size) {
  const touch = size.width < 1024 || size.height < 500;
  const mobile = touch && engine !== "firefox";
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: touch ? 2 : 1,
    reducedMotion: motion ? "no-preference" : "reduce",
    ...(engine === "firefox" ? {} : { hasTouch: touch, isMobile: mobile }),
  });
  await guardWrites(context);
  await cachePhotos(context);
  if (old) await pretend(context, old);
  await context.addInitScript(
    ({ theme, lite, text }) => {
      try {
        localStorage.setItem("nsusc-theme", theme);
      } catch {}
      const set = () => {
        if (!document.documentElement) return;
        if (lite) document.documentElement.dataset.lite = "1";
        if (text !== 100) document.documentElement.style.fontSize = `${text}%`;
      };
      set();
      document.addEventListener("DOMContentLoaded", set);
      window.__shift = 0;
      window.__shifts = [];
      try {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (e.hadRecentInput) continue;
            window.__shift += e.value;
            const n = e.sources?.[0]?.node;
            if (e.value > 0.01) window.__shifts.push(`${e.value.toFixed(3)} ${n?.nodeType === 1 ? `${n.tagName.toLowerCase()}.${String(n.className).split(" ").slice(0, 2).join(".")}` : "?"}`);
          }
        }).observe({ type: "layout-shift", buffered: true });
      } catch {}
    },
    { theme, lite, text },
  );
  return { context, touch };
}

async function visit(context, route, touch, engine, size) {
  const page = await context.newPage();
  const errors = new Set();
  const note = (t) => !EXPECTED.test(t) && errors.size < 12 && errors.add(t.replace(/apikey=[^&\s'"]+/g, "apikey=…").replace(/\s+/g, " ").slice(0, 220));
  page.on("console", (m) => m.type() === "error" && !EXPECTED.test(m.location().url) && note(`console: ${m.text()}`));
  page.on("pageerror", (e) => note(`error: ${e.message}`));
  page.on("requestfailed", (r) => !/ERR_ABORTED|cancelled|NS_BINDING_ABORTED/i.test(r.failure()?.errorText ?? "") && note(`failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on("response", (r) => r.status() >= 400 && r.request().resourceType() !== "document" && note(`${r.status()}: ${r.url()}`));
  try {
    const response = await page.goto(BASE + route, { waitUntil: "load", timeout: 90_000 });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForTimeout(700);
    const found = await page.evaluate(inspect, { touch, exempt: TAP_EXEMPT });
    found.cls = Number((await page.evaluate(() => window.__shift ?? 0)).toFixed(3));
    if (found.cls > 0.05) found.shifts = await page.evaluate(() => window.__shifts.slice(0, 6));
    if (shots) {
      await sheet(page, `${shots}/${short(route)}-${engine}-${size.name}.jpg`).catch((e) => note(`screenshot: ${e.message.split("\n")[0]}`));
    }
    return { status: response?.status(), ...found, errors: [...errors] };
  } catch (e) {
    return { error: String(e).split("\n")[0].slice(0, 200), errors: [...errors] };
  } finally {
    await page.close().catch(() => {});
  }
}

/**
 * The page as a strip of screens, side by side. (Not a full-page screenshot: sections outside
 * the screen use content-visibility and stay blank in those.)
 */
async function sheet(page, path) {
  const { width, height } = page.viewportSize();
  const tiles = [];
  const each = Math.max(1, Math.round(1600 / height)); // screens in one column
  for (let i = 0; i < 60; i++) {
    const more = await page.evaluate(async (y) => {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 350));
      return y + innerHeight < document.scrollingElement.scrollHeight - 2;
    }, i * (height - 80));
    tiles.push(await page.screenshot({ scale: "css" }));
    if (!more) break;
  }
  const columns = Math.ceil(tiles.length / each);
  await sharp({ create: { width: columns * (width + 12), height: each * (height + 12), channels: 3, background: "#f0f" } })
    .composite(tiles.map((input, i) => ({ input, left: Math.floor(i / each) * (width + 12), top: (i % each) * (height + 12) })))
    .jpeg({ quality: 80 })
    .toFile(path);
}

/** One load, then every width in turn: finds the widths between the usual sizes where a page breaks. */
async function drag(context, route) {
  const page = await context.newPage();
  const found = [];
  try {
    await page.goto(BASE + route, { waitUntil: "load", timeout: 90_000 });
    await page.waitForTimeout(700);
    for (let width = 320; width <= 1024; width += 8) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(60);
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out = [];
        if (document.scrollingElement.scrollWidth > vw + 1) out.push(`page is ${document.scrollingElement.scrollWidth - vw}px too wide`);
        for (const el of document.querySelectorAll("h1, h2, h3, p, a, button, li, dt, dd")) {
          if (el.closest("[aria-hidden=true], .sr-only")) continue;
          const b = el.getBoundingClientRect();
          if (!b.width || !el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
          let clipped = false;
          for (let a = el; a && a !== document.body; a = a.parentElement) if (/(hidden|clip|auto|scroll)/.test(getComputedStyle(a).overflowX) || getComputedStyle(a).position === "fixed") clipped = true;
          if (!clipped && (b.right > vw + 2 || b.left < -2)) out.push(`cut: ${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 40)}"`);
        }
        return out.slice(0, 5);
      });
      for (const x of r) found.push({ width, what: x });
    }
  } catch (e) {
    found.push({ width: 0, what: String(e).split("\n")[0].slice(0, 160) });
  }
  await page.close();
  return found;
}

const results = [];
const started = Date.now();
for (const engine of browsers) {
  const browser = await engines[engine].launch(exe ? { executablePath: exe } : {});
  const list = sweep ? [{ name: "sweep", width: 320, height: 800 }] : sizes;
  // Each job keeps one browser window per size; pages of a size run one after another.
  const queue = sweep ? routes.map((route) => ({ size: list[0], routes: [route] })) : list.flatMap((size) => chunk(routes, Math.ceil(routes.length / 2)).map((r) => ({ size, routes: r })));
  await Promise.all(
    Array.from({ length: Math.min(jobs, queue.length) }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        const { context, touch } = await open(browser, engine, job.size);
        for (const route of job.routes) {
          if (sweep) results.push({ browser: engine, size: "sweep", route, sweep: await drag(context, route) });
          else results.push({ browser: engine, size: job.size.name, route, ...(await visit(context, route, touch, engine, job.size)) });
        }
        await context.close();
      }
    }),
  );
  await browser.close();
}
function chunk(xs, n) {
  const out = [];
  for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
  return out;
}

mkdirSync("qa/results", { recursive: true });
const file = `qa/results/audit-${label}.json`;
writeFileSync(file, JSON.stringify(results, null, 1));

// The same finding on many sizes is one line.
const groups = new Map();
const put = (kind, route, what, where) => {
  const key = `${kind}|${route}|${what.replace(/\d+(\.\d+)?/g, "#")}`;
  const g = groups.get(key) ?? { kind, route, what, where: [] };
  g.where.push(where);
  groups.set(key, g);
};
for (const r of results) {
  const at = `${r.browser[0].toUpperCase()}${r.size}`;
  if (r.error) put("ERROR", r.route, r.error, at);
  if (r.overflow) put("SIDEWAYS", r.route, `${r.sw} > ${r.vw} ${r.over.map((o) => o.el).join(" | ")}`, at);
  for (const [key, kind] of Object.entries({ cut: "CUT OFF", clipped: "CLIPPED", invisible: "INVISIBLE", covered: "COVERED", small: "TAP < 44", smallText: "TEXT < 14", images: "PHOTO", inputs: "INPUT < 16", stickyBroken: "STICKY", errors: "CONSOLE" })) for (const x of r[key] ?? []) put(kind, r.route, x, at);
  if (r.cls > 0.05) put("SHIFT", r.route, `${r.cls} ${(r.shifts ?? []).join("; ")}`, at);
  for (const s of r.sweep ?? []) put("WIDTH", r.route, s.what, s.width);
}
const total = new Set(results.map((r) => `${r.browser} ${r.size}`)).size;
for (const g of [...groups.values()].sort((a, b) => a.kind.localeCompare(b.kind) || b.where.length - a.where.length)) {
  const w = [...new Set(g.where)];
  console.log(`${g.kind.padEnd(10)} ${g.route.padEnd(24).slice(0, 44)} ${g.what}  [${w.length > 8 ? `${w.length} of ${sweep ? 89 : total}: ${w.slice(0, 3).join(" ")} … ${w.at(-1)}` : w.join(" ")}]`);
}
console.log(`\n${results.filter((r) => r.overflow).length} pages scroll sideways of ${results.length} loads, ${results.filter((r) => r.error).length} didn't load. ${Math.round((Date.now() - started) / 1000)}s. Saved ${file}`);

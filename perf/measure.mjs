// Lighthouse (mobile + desktop) and response checks for every public route.
//
//   node perf/measure.mjs http://localhost:3100 perf/results/baseline
//
// Writes <out>.json (raw numbers) and prints a markdown table. Needs a production build
// (`next build && next start`), not the dev server. Chrome: CHROME_PATH or the default
// Windows install path.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import path from "node:path";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "perf/results/run";
const ALL_ROUTES = [
  "/",
  "/events",
  "/events/ncc/2026",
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
// PERF_ROUTES="/,/events" measures only those.
const ROUTES = process.env.PERF_ROUTES ? process.env.PERF_ROUTES.split(",") : ALL_ROUTES;
const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const LH = path.resolve("node_modules/.bin/lighthouse" + (process.platform === "win32" ? ".cmd" : ""));
const tmp = path.resolve(path.dirname(OUT), "lh-tmp");
mkdirSync(tmp, { recursive: true });

const kb = (b) => Math.round(b / 1024);

// One retry on a dropped connection, so a single hiccup doesn't end the run.
async function get(url, tries = 3) {
  try {
    return await fetch(url);
  } catch (err) {
    if (tries <= 1) throw err;
    await new Promise((r) => setTimeout(r, 1500));
    return get(url, tries - 1);
  }
}

async function headers(route) {
  await get(BASE + route); // warm the route (and the data cache) before timing it
  const t0 = performance.now();
  const res = await get(BASE + route);
  const html = await res.text();
  const ttfb = Math.round(performance.now() - t0);
  return {
    status: res.status,
    cache: res.headers.get("cache-control"),
    vercelCache: res.headers.get("x-vercel-cache"),
    nextCache: res.headers.get("x-nextjs-cache"),
    htmlKB: kb(Buffer.byteLength(html)),
    htmlGzKB: kb(gzipSync(html).length),
    r2dev: (html.match(/r2\.dev/g) ?? []).length,
    opacity0: (html.match(/opacity:\s*0[;"]/g) ?? []).length,
    fetchMs: ttfb,
  };
}

function lighthouse(route, form, tries = 2) {
  try {
    return runLighthouse(route, form);
  } catch (err) {
    if (tries <= 1) throw err;
    return lighthouse(route, form, tries - 1);
  }
}

function runLighthouse(route, form) {
  const file = path.join(tmp, `${route.replace(/[^a-z0-9]+/gi, "_") || "home"}-${form}.json`);
  const args = [BASE + route, "--quiet", "--output=json", `--output-path=${file}`, "--only-categories=performance", `--chrome-flags=--headless=new --no-sandbox`];
  if (form === "desktop") args.push("--preset=desktop");
  execFileSync(LH, args, { stdio: "ignore", env: { ...process.env, CHROME_PATH: CHROME }, shell: process.platform === "win32" });
  const r = JSON.parse(readFileSync(file, "utf8"));
  const a = r.audits;
  const items = a["resource-summary"]?.details?.items ?? [];
  const by = (type) => items.find((i) => i.resourceType === type)?.transferSize ?? 0;
  return {
    score: Math.round((r.categories.performance.score ?? 0) * 100),
    ttfb: Math.round(a["server-response-time"]?.numericValue ?? 0),
    fcp: Math.round(a["first-contentful-paint"].numericValue),
    lcp: Math.round(a["largest-contentful-paint"].numericValue),
    cls: Number((a["cumulative-layout-shift"].numericValue ?? 0).toFixed(3)),
    tbt: Math.round(a["total-blocking-time"].numericValue),
    jsKB: kb(by("script")),
    imgKB: kb(by("image")),
    fontKB: kb(by("font")),
    docKB: kb(by("document")),
    totalKB: kb(by("total")),
    dom: a["dom-size"]?.numericValue ?? null,
  };
}

const results = {};
for (const route of ROUTES) {
  process.stderr.write(`${route} … `);
  const h = await headers(route);
  const mobile = lighthouse(route, "mobile");
  const desktop = lighthouse(route, "desktop");
  results[route] = { headers: h, mobile, desktop };
  process.stderr.write(`mobile ${mobile.score}, desktop ${desktop.score}\n`);
}
mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(`${OUT}.json`, JSON.stringify({ base: BASE, at: new Date().toISOString(), results }, null, 2));

const rows = Object.entries(results).map(
  ([r, { headers: h, mobile: m, desktop: d }]) =>
    `| ${r} | ${m.score} / ${d.score} | ${m.ttfb} | ${m.fcp} | ${m.lcp} | ${m.cls} | ${m.tbt} | ${h.htmlGzKB} | ${m.jsKB} | ${m.imgKB} | ${m.fontKB} | ${m.dom} | ${h.cache ?? ""} |`,
);
console.log(
  [
    "| Route | Perf (mobile / desktop) | TTFB ms | FCP ms | LCP ms | CLS | TBT ms | HTML gz KB | JS KB | Img KB | Font KB | DOM | cache-control |",
    "|---|---|---|---|---|---|---|---|---|---|---|---|---|",
    ...rows,
  ].join("\n"),
);
if (!existsSync(OUT + ".json")) process.exit(1);

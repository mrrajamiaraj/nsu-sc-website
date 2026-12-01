// Mobile Lighthouse numbers for the live site, run by Google PageSpeed Insights (no local Chrome,
// production fonts and images). Usage: node perf/psi.mjs perf/results/psi-before.json / /events
import { writeFileSync } from "node:fs";

const [out, ...routes] = process.argv.slice(2);
const SITE = process.env.SITE ?? "https://nsusc.org";
const rows = [];
for (const route of routes) {
  const url = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(SITE + route)}&strategy=mobile&category=performance`;
  let json = null;
  for (let attempt = 0; attempt < 3 && !json?.lighthouseResult; attempt++) {
    const res = await fetch(url);
    json = await res.json();
    if (!json.lighthouseResult) await new Promise((r) => setTimeout(r, 5000));
  }
  const a = json?.lighthouseResult?.audits ?? {};
  const v = (k) => (a[k]?.numericValue != null ? Math.round(a[k].numericValue) : null);
  const row = {
    route,
    score: json?.lighthouseResult ? Math.round(json.lighthouseResult.categories.performance.score * 100) : null,
    ttfb: v("server-response-time"),
    fcp: v("first-contentful-paint"),
    lcp: v("largest-contentful-paint"),
    tbt: v("total-blocking-time"),
    cls: a["cumulative-layout-shift"]?.numericValue ?? null,
    error: json?.error?.message ?? null,
  };
  rows.push(row);
  console.log(JSON.stringify(row));
}
writeFileSync(out, JSON.stringify({ site: SITE, at: new Date().toISOString(), rows }, null, 2));

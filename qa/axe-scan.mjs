// Lists serious/critical axe violations per route (Chromium, phone and laptop widths).
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
const ROUTES = ["/", "/events", "/events/ncc/2026", "/events/ncc/2019", "/teams", "/teams/football-men", "/achievements", "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026", "/about", "/alumni", "/members", "/blog", "/blog/mridul-futsal-league-bangladesh-2026", "/contact"];
const browser = await chromium.launch();
const seen = new Map();
for (const width of [390, 1366]) {
  const page = await (await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" })).newPage();
  for (const route of process.argv[2] ? process.argv[2].split(",") : ROUTES) {
    await page.goto("http://localhost:3000" + route, { waitUntil: "load" });
    await page.waitForTimeout(800);
    const r = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
    for (const v of r.violations.filter((v) => v.impact === "serious" || v.impact === "critical"))
      for (const n of v.nodes) {
        const key = `${v.id} | ${n.target.join(" ")}`.slice(0, 200);
        if (!seen.has(key)) seen.set(key, { route, width, html: n.html.slice(0, 160), summary: (n.failureSummary ?? "").split("\n")[1]?.trim().slice(0, 140) });
      }
  }
}
await browser.close();
for (const [k, v] of seen) console.log(`${v.route} @${v.width}\n  ${k}\n  ${v.html}\n  ${v.summary}`);
console.log(seen.size, "distinct");

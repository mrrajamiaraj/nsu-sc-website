// Text contrast (WCAG AA, axe "color-contrast") on every public route in both themes, at a
// phone and a laptop width. Needs the dev server on :3000.
//   node qa/theme-contrast.mjs                 all routes, both themes
//   node qa/theme-contrast.mjs light /events   one theme, some routes
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";

const ROUTES = ["/", "/events", "/events/ncc/2026", "/teams", "/teams/football-men", "/achievements", "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026", "/about", "/alumni", "/members", "/blog", "/blog/mridul-futsal-league-bangladesh-2026", "/contact", "/admin/login"];
const themes = ["dark", "light"].filter((t) => !process.argv[2] || process.argv[2] === t || !["dark", "light"].includes(process.argv[2]));
const routes = process.argv.slice(2).filter((a) => a.startsWith("/"));

const browser = await chromium.launch();
const rows = [];
for (const theme of themes) {
  for (const width of [390, 1366]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    await context.addInitScript((t) => localStorage.setItem("nsusc-theme", t), theme);
    const page = await context.newPage();
    for (const route of routes.length ? routes : ROUTES) {
      await page.goto("http://localhost:3000" + route, { waitUntil: "load" });
      // Bring lazy and scroll-revealed sections in.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(500);
      const r = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
      for (const v of r.violations)
        for (const n of v.nodes) {
          const d = n.any[0]?.data ?? {};
          rows.push({ theme, width, route, target: n.target.join(" ").slice(0, 110), ratio: d.contrastRatio, fg: d.fgColor, bg: d.bgColor, text: n.html.replace(/<[^>]+>/g, "").trim().slice(0, 50) });
        }
    }
    await context.close();
  }
}
await browser.close();

const summary = {};
for (const r of rows) summary[`${r.theme} ${r.route}`] = (summary[`${r.theme} ${r.route}`] ?? 0) + 1;
console.log(summary);
const seen = new Set();
for (const r of rows) {
  const key = `${r.theme}|${r.route}|${r.target}`;
  if (seen.has(key)) continue;
  seen.add(key);
  console.log(`${r.theme} ${r.route} @${r.width} ${r.ratio}:1 fg ${r.fg} on ${r.bg} — "${r.text}" — ${r.target}`);
}
console.log(rows.length, "failing nodes");

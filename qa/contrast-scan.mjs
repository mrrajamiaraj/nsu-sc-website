// Colour-contrast findings per route (kept out of the CI gate: fixing them changes the design).
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
const ROUTES = ["/", "/events", "/events/ncc/2026", "/teams", "/teams/football-men", "/achievements", "/about", "/alumni", "/members", "/blog", "/blog/mridul-futsal-league-bangladesh-2026", "/contact"];
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: "reduce" })).newPage();
for (const route of ROUTES) {
  await page.goto("http://localhost:3000" + route, { waitUntil: "load" });
  await page.waitForTimeout(800);
  const r = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  const nodes = r.violations.flatMap((v) => v.nodes);
  const ratios = nodes.map((n) => (n.any[0]?.data?.contrastRatio ?? 0)).filter(Boolean);
  console.log(route.padEnd(48), String(nodes.length).padStart(3), "nodes", ratios.length ? `lowest ${Math.min(...ratios).toFixed(2)}:1` : "");
}
await browser.close();

// Builds the route × project table for qa/responsive-report.md from a Playwright JSON report.
//   PLAYWRIGHT_JSON_OUTPUT_NAME=qa/results/final.json npx playwright test --grep-invert @visual --reporter=json
//   node qa/report-table.mjs qa/results/final.json
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2] ?? "qa/results/final.json";
const report = JSON.parse(readFileSync(file, "utf8"));
const cells = new Map(); // route -> project -> { pass, fail, notes }
const projects = new Set();

function walk(suite, route) {
  const r = suite.title?.startsWith("/") ? suite.title : route;
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      const project = t.projectName;
      projects.add(project);
      const status = t.results.at(-1)?.status ?? t.status;
      if (status === "skipped") continue;
      const key = r ?? "(overlay)";
      const row = cells.get(key) ?? new Map();
      const c = row.get(project) ?? { pass: 0, fail: 0, notes: [] };
      if (status === "passed") c.pass++;
      else {
        c.fail++;
        c.notes.push(spec.title);
      }
      row.set(project, c);
      cells.set(key, row);
    }
  }
  for (const s of suite.suites ?? []) walk(s, r);
}
for (const s of report.suites) walk(s, null);

const cols = Array.from(projects);
const lines = [`| Route | ${cols.join(" | ")} |`, `|---|${cols.map(() => "---").join("|")}|`];
const notes = [];
for (const [route, row] of cells) {
  lines.push(
    `| \`${route}\` | ${cols
      .map((p) => {
        const c = row.get(p);
        if (!c) return "–";
        if (!c.fail) return "✅";
        notes.push(`- \`${route}\` · ${p}: ${c.notes.join(", ")}`);
        return "❌";
      })
      .join(" | ")} |`,
  );
}
const total = Array.from(cells.values()).flatMap((r) => Array.from(r.values()));
const summary = `${total.reduce((n, c) => n + c.pass, 0)} checks passed, ${total.reduce((n, c) => n + c.fail, 0)} failed, across ${cols.length} projects.`;
const out = [summary, "", ...lines, "", ...(notes.length ? ["Failures:", ...notes] : [])].join("\n");
writeFileSync("qa/results/table.md", out);
console.log(out);

// Lists the pages whose before and after pictures differ, from test-results (Markdown, for the
// summary of the "screenshots, before and after" job in .github/workflows/responsive.yml).
import fs from "node:fs";
import sharp from "sharp";

const NAMES = { "chromium-360": "Android phone", "webkit-390": "iPhone", "chromium-1366": "Laptop" };
const load = (file) => sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });

/** The stretches of the page, top to bottom, where the two pictures are not the same. */
async function differences(before, after) {
  const [a, b] = await Promise.all([load(before), load(after)]);
  const width = Math.min(a.info.width, b.info.width);
  const height = Math.min(a.info.height, b.info.height);
  const parts = [];
  for (let y = 0; y < height; y++) {
    let same = true;
    for (let x = 0; x < width && same; x++) {
      const i = (y * a.info.width + x) * 3;
      const j = (y * b.info.width + x) * 3;
      same = Math.abs(a.data[i] - b.data[j]) + Math.abs(a.data[i + 1] - b.data[j + 1]) + Math.abs(a.data[i + 2] - b.data[j + 2]) <= 60;
    }
    if (same) continue;
    const last = parts.at(-1);
    if (last && y - last[1] <= 40) last[1] = y;
    else parts.push([y, y]);
  }
  return { parts, taller: b.info.height - a.info.height };
}

const rows = [];
for (const dir of fs.existsSync("test-results") ? fs.readdirSync("test-results").sort() : []) {
  const project = Object.keys(NAMES).find((name) => dir.endsWith(name));
  if (!project) continue; // a second try ends in "-retry1"
  const files = fs.readdirSync(`test-results/${dir}`);
  const before = files.find((f) => f.endsWith("-expected.png"));
  const after = files.find((f) => f.endsWith("-actual.png"));
  const page = (after ?? before ?? dir).replace(/-(expected|actual)\.png$/, "");
  if (!before || !after) {
    rows.push(`| ${page} | ${NAMES[project]} | No pair of pictures: the page is new, gone, or didn't load |`);
    continue;
  }
  const { parts, taller } = await differences(`test-results/${dir}/${before}`, `test-results/${dir}/${after}`);
  const where = parts.slice(0, 4).map(([from, to]) => `${from} to ${to}`).join(", ") + (parts.length > 4 ? ` and ${parts.length - 4} more` : "");
  rows.push(`| ${page} | ${NAMES[project]} | ${where || "none"}${taller ? `. The page is ${Math.abs(taller)}px ${taller > 0 ? "longer" : "shorter"}` : ""} |`);
}

console.log(
  rows.length
    ? ["### Pages that look different after this change", "", "| Page | Screen | Where, in px from the top |", "|---|---|---|", ...rows, "", "Both pictures and the difference: download **before-and-after** under Artifacts and open `index.html`. Merge if every difference is meant."].join("\n")
    : "### No page looks different after this change",
);

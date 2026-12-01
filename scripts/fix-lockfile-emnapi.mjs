// npm on Windows leaves two Linux-only peer packages out of package-lock.json, and `npm ci` on
// GitHub's Linux runners then refuses the lockfile (see .github/workflows/security.yml).
// After changing dependencies on Windows, write the lockfile with the npm version CI uses and
// then run this:
//   npx npm@11.19.1 install --package-lock-only --ignore-scripts
//   node scripts/fix-lockfile-emnapi.mjs
import { readFileSync, writeFileSync } from "node:fs";

const file = new URL("../package-lock.json", import.meta.url);
const lock = JSON.parse(readFileSync(file, "utf8"));
const wanted = {
  "node_modules/@emnapi/core": {
    version: "2.0.0-beta.5",
    resolved: "https://registry.npmjs.org/@emnapi/core/-/core-2.0.0-beta.5.tgz",
    integrity: "sha512-j/U3gt61ObgCsoGDK9A6BhfgSjQJXXliyUrwha3IS79Sx3RmH4f2vUR88L/YlPc9GoIr8CAL3hZUFEHCaNrt4w==",
    dev: true,
    license: "MIT",
    optional: true,
    peer: true,
    dependencies: { "@emnapi/wasi-threads": "2.3.0", tslib: "^2.4.0" },
  },
  "node_modules/@emnapi/runtime": {
    version: "2.0.0-beta.5",
    resolved: "https://registry.npmjs.org/@emnapi/runtime/-/runtime-2.0.0-beta.5.tgz",
    integrity: "sha512-XqbnvERLB4xoVhldgwBW/PE6e0xJ0Kao4ZyauYBl11hTli0oefMnM+pb4nlo0XaEbSyMVcFhYDynTDunQVobnQ==",
    dev: true,
    license: "MIT",
    optional: true,
    peer: true,
    dependencies: { tslib: "^2.4.0" },
  },
};
const missing = Object.keys(wanted).filter((k) => !lock.packages[k]);
if (!missing.length || !lock.packages["node_modules/@emnapi/wasi-threads"]) {
  console.log("lockfile ok");
  process.exit(0);
}
// Insert just before @emnapi/wasi-threads, keeping npm's order.
const packages = {};
for (const [k, v] of Object.entries(lock.packages)) {
  if (k === "node_modules/@emnapi/wasi-threads") for (const m of missing) packages[m] = wanted[m];
  packages[k] = v;
}
lock.packages = packages;
writeFileSync(file, JSON.stringify(lock, null, 2) + "\n");
console.log("added", missing.join(", "));

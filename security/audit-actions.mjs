// Every action name the site's code passes to logAuditEvent(). Used by audit-actions.test.mjs.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

function* sources(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, e.name);
    if (e.isDirectory()) yield* sources(path);
    else if (/\.tsx?$/.test(e.name)) yield path;
  }
}

/** The text of each call's arguments, by matching brackets. */
function calls(text) {
  const found = [];
  for (const m of text.matchAll(/logAuditEvent\(/g)) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    while (depth && i < text.length) {
      if (text[i] === "(") depth++;
      if (text[i] === ")") depth--;
      i++;
    }
    found.push(text.slice(start, i - 1));
  }
  return found;
}

export function actionsInCode() {
  const names = new Set();
  const unclear = [];
  for (const dir of ["app", "lib", "components"])
    for (const path of sources(join(root, dir))) {
      if (path.replace(/\\/g, "/").endsWith("lib/audit.ts")) continue;
      for (const call of calls(readFileSync(path, "utf8"))) {
        const found = call.match(/action:([\s\S]*?)(?:,\s*\w+:|,?\s*\}\s*,?\s*$)/)?.[1].match(/["'][A-Z][A-Z_]+["']/g);
        if (found) found.forEach((s) => names.add(s.slice(1, -1)));
        else unclear.push(`${path}: ${call.slice(0, 120)}`);
      }
    }
  return { names: [...names].sort(), unclear };
}

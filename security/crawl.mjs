// Crawls a running site from "/" through its internal links and reports pages that don't
// answer 200, plus images that 404. Use on localhost or a preview, not on nsusc.org.
//   node security/crawl.mjs [baseUrl] [maxPages]
const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const MAX = Number(process.argv[3] ?? 400);
const seen = new Map(); // path -> status
const from = new Map(); // path -> first page linking to it
const images = new Map(); // url -> first page
const queue = ["/"];
const SKIP = /^\/(admin|api|_next|auth)\b|\.(png|jpe?g|webp|svg|ico|xml|txt|pdf|mp4)$/i;

async function visit(path) {
  let res;
  try {
    res = await fetch(BASE + path, { redirect: "manual" });
  } catch (e) {
    seen.set(path, "ERR " + e.message);
    return;
  }
  const loc = res.headers.get("location");
  seen.set(path, res.status + (loc ? " -> " + loc : ""));
  if (loc && res.status >= 300 && res.status < 400) {
    const next = new URL(loc, BASE + path);
    if (next.origin === BASE && !seen.has(next.pathname) && !queue.includes(next.pathname)) queue.push(next.pathname), from.set(next.pathname, path);
    return;
  }
  if (!res.ok || !(res.headers.get("content-type") ?? "").includes("text/html")) return;
  const html = await res.text();
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"#]+)/g)) {
    const url = new URL(href.replace(/&amp;/g, "&"), BASE + path);
    if (url.origin !== BASE) continue;
    const p = url.pathname + url.search;
    if (SKIP.test(url.pathname) || seen.has(p) || queue.includes(p)) continue;
    queue.push(p);
    from.set(p, path);
  }
  for (const [, src] of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)/g)) {
    const u = src.replace(/&amp;/g, "&");
    if (/^https?:/.test(u) && !images.has(u)) images.set(u, path);
  }
}

while (queue.length && seen.size < MAX) {
  const batch = queue.splice(0, 4);
  await Promise.all(batch.map(visit));
}
const bad = [...seen].filter(([, s]) => !/^(200|30[78] -> )/.test(String(s)));
const redirects = [...seen].filter(([, s]) => /^30/.test(String(s)));
console.log(`pages: ${seen.size} (queue left: ${queue.length})  redirects: ${redirects.length}`);
for (const [p, s] of bad) console.log(`  BAD ${s}  ${p}   (linked from ${from.get(p) ?? "-"})`);
// Images: HEAD each distinct one, 6 at a time.
const imgList = [...images.keys()];
const badImages = [];
for (let i = 0; i < imgList.length; i += 6) {
  await Promise.all(imgList.slice(i, i + 6).map(async (u) => {
    const r = await fetch(u, { method: "HEAD" }).catch(() => null);
    if (!r || !r.ok) badImages.push(`${r?.status ?? "ERR"} ${u} (on ${images.get(u)})`);
  }));
}
console.log(`images checked: ${imgList.length}, broken: ${badImages.length}`);
for (const b of badImages.slice(0, 30)) console.log("  IMG " + b);
process.exitCode = bad.length || badImages.length ? 1 : 0;

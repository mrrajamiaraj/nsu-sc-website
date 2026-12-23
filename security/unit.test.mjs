// Unit tests for the security helpers. Run: node --test security/
// (Node 24 runs the .ts files directly; the server code at the end gets stand-ins for its imports.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { safeNext } from "../lib/admin/access.ts";
import { sniffImage, sniffVideo } from "../lib/file-signature.ts";
import { stripPrivate, MEMBER_COLUMNS, PLAYER_COLUMNS, ALUMNI_COLUMNS } from "../lib/data/public-columns.ts";
import { contactRow } from "../lib/contacts.ts";
import { gateFor } from "../lib/admin/gate.ts";
import { clientIp, lockoutKey } from "../lib/admin/lockout.ts";
import { httpsUrl } from "../lib/safe-url.ts";
import { sameOrigin } from "../lib/same-origin.ts";

test("?next= only accepts same-site paths (no open redirect)", () => {
  assert.equal(safeNext("/admin/dashboard/teams"), "/admin/dashboard/teams");
  assert.equal(safeNext("/admin?tab=1"), "/admin?tab=1");
  for (const bad of ["//evil.com", "/\\evil.com", "/\t/evil.com", "/\n/evil.com", "/\r//evil.com", "/%2F/x\\y","https://evil.com", "evil.com", "javascript:alert(1)", "", null, undefined, 42, "/admin/login", "/admin/login?next=/x"]) {
    assert.equal(safeNext(bad), null, String(bad));
  }
  assert.equal(safeNext("/" + "a".repeat(2000)).length, 512);
});

const bytes = (...xs) => Uint8Array.from(xs);
const text = (s) => new TextEncoder().encode(s);

test("the password-reset link only continues on this site", () => {
  const go = (next) => new URL(safeNext(next) ?? "/admin/dashboard", "https://nsusc.org").href;
  assert.equal(go("/admin/reset-password"), "https://nsusc.org/admin/reset-password");
  for (const bad of ["@evil.example", ".evil.example", "//evil.example", "/\\evil.example", null]) assert.equal(go(bad), "https://nsusc.org/admin/dashboard", String(bad));
});

test("stories only show pictures from the site's own storage", async () => {
  const { sanitizeHtml } = await import("../lib/sanitize.ts");
  for (const bad of ["http://media.nsusc.org/a.webp", "https://other.example/a.png", "//other.example/a.png", "/\\other.example/a.png", "https://media.nsusc.org.evil.example/a.png", "data:image/png;base64,AAAA", ""])
    assert.doesNotMatch(sanitizeHtml(`<p>x</p><img src="${bad}">`), /<img/, bad);
  assert.match(sanitizeHtml('<img src="https://media.nsusc.org/blog/a.webp" alt="x">'), /<img src="https:\/\/media\.nsusc\.org/);
  assert.match(sanitizeHtml('<img src="/crest.png">'), /<img/);
});

test("uploads are typed by content, not by name", () => {
  assert.equal(sniffImage(bytes(0xff, 0xd8, 0xff, 0xe0)), "jpeg");
  assert.equal(sniffImage(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)), "png");
  assert.equal(sniffImage(text("RIFF\0\0\0\0WEBPVP8 ")), "webp");
  assert.equal(sniffImage(text('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')), null);
  assert.equal(sniffImage(text("<html><img src=x onerror=alert(1)>")), null);
  assert.equal(sniffImage(text("RIFF\0\0\0\0WAVE")), null);
  assert.equal(sniffImage(bytes()), null);
  assert.equal(sniffVideo(text("\0\0\0\x18ftypmp42")), "mp4");
  assert.equal(sniffVideo(bytes(0x1a, 0x45, 0xdf, 0xa3, 0x01)), "webm");
  assert.equal(sniffVideo(text("<html>")), null);
});

test("public rows never carry email, phone or WhatsApp", () => {
  const [row] = stripPrivate([{ id: 1, name: "A", email: "a@b.c", phone: "01700000000", whatsapp: "x", show_phone_publicly: true, facebook: "f" }]);
  assert.deepEqual(row, { id: 1, name: "A", facebook: "f" });
  for (const cols of [MEMBER_COLUMNS, PLAYER_COLUMNS, ALUMNI_COLUMNS]) assert.doesNotMatch(cols, /email|phone|whatsapp/);
});

test("contact details: saved only when there is something, private unless switched on", () => {
  assert.equal(contactRow("member", "id1", { email: " ", phone: "", whatsapp: null, showPublicly: true }), null);
  const row = contactRow("player", "id2", { email: " p@x.y ", phone: null, showPublicly: false });
  assert.equal(row.email, "p@x.y");
  assert.equal(row.show_publicly, false);
  assert.equal(row.person_type, "player");
});

test("admin area: password alone isn't enough (aal2 needed)", () => {
  assert.equal(gateFor(false, false, null), "signed-out");
  assert.equal(gateFor(true, false, "aal2"), "not-admin");
  assert.equal(gateFor(true, true, "aal1"), "needs-mfa");
  assert.equal(gateFor(true, true, undefined), "needs-mfa");
  assert.equal(gateFor(true, true, "aal2"), "ok");
});

test("login lockout is per (address, email), never one shared row", () => {
  const a = lockoutKey("1.2.3.4", "Admin@Example.com");
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.equal(a, lockoutKey(" 1.2.3.4", "admin@example.com "), "same pair, same key");
  assert.notEqual(a, lockoutKey("5.6.7.8", "admin@example.com"), "an attacker's address doesn't lock the admin's");
  assert.notEqual(a, lockoutKey("1.2.3.4", "other@example.com"));
  assert.equal(clientIp(new Map([["x-forwarded-for", "9.9.9.9, 10.0.0.1"]])), "9.9.9.9");
});


test("CMS links: web addresses only", () => {
  assert.equal(httpsUrl("https://www.facebook.com/x"), "https://www.facebook.com/x");
  assert.equal(httpsUrl("http://facebook.com/x"), "https://facebook.com/x");
  for (const bad of ["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,<script>alert(1)</script>", "vbscript:x", "//evil.com", "https://", "facebook.com/x", null, 5]) {
    assert.equal(httpsUrl(bad), null, String(bad));
  }
});

test("blog HTML: script payloads are removed", async () => {
  const { sanitizeHtml } = await import("../lib/sanitize.ts");
  const dirty = [
    '<img src=x onerror=alert(1)>',
    '<a href="javascript:alert(1)">x</a>',
    '<svg><script>alert(1)</script></svg>',
    '<p onclick="alert(1)">x</p>',
    '<iframe src="https://evil.com"></iframe>',
    '<a href="https://evil.com" target="_blank">x</a>',
    '<img src="data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=">',
  ].map(sanitizeHtml).join("\n");
  for (const bad of [/onerror/i, /javascript:/i, /<script/i, /<svg/i, /onclick/i, /<iframe/i, /data:image/i]) assert.doesNotMatch(dirty, bad);
  assert.match(dirty, /target="_blank" rel="noopener noreferrer"/);
});

test("admin-guard checker: accepted and refused first lines", async () => {
  const { isGuard, unguarded } = await import("./check-admin-guards.mjs");
  for (const ok of [
    "await requireAdmin();",
    "  await requireAdmin();  ",
    "const supabase = await requireAdmin();",
    "let db = await requireAdmin();",
    'await requireAdmin("events");',
    'const supabase = await requireAdmin("backups", "view");',
    "await requireTeam(teamId);",
    'await requireTeam(null, "delete");',
    'await requireSeries(String(formData.get("seriesId") ?? "") || null);',
    'await requireEvent(id, "delete");',
    "const r = await superAdmin(true);",
  ])
    assert.equal(isGuard(ok), true, ok);
  for (const bad of [
    "requireAdmin();",
    "const supabase = await createClient();",
    "await requireAdmin(); doSomething();",
    "// await requireAdmin();",
    "await requireAdmin(role);",
    "await requireAdmin(EDITORS);",
    'await requireAdmin("events"); doSomething();',
    "await requireTeam(id); x();",
    "var x = await requireAdmin();",
    "",
  ])
    assert.equal(isGuard(bad), false, bad);
  const src = '"use server";\nexport async function a() {\n  await requireAdmin();\n}\nexport async function b(x: string) {\n  const y = 1;\n}\n';
  assert.deepEqual(unguarded(src), ["b"]);
});

// ---- Server code with the database, email and session replaced by stand-ins --------------------

const world = { service: null, client: null, user: null, mail: [] };
globalThis.__world = world;
const STAND_INS = {
  "@/lib/supabase/admin": "export const serviceClient = () => globalThis.__world.service;",
  "@/lib/supabase/server": "export const createClient = async () => globalThis.__world.client;",
  "@/lib/admin/session": "export const getAdminSession = async () => ({ user: globalThis.__world.user });",
  "@/lib/admin/notify": "export const notifyNewRequest = async (r) => void globalThis.__world.mail.push(r); export const sendConfirmLink = async () => true;",
  "@/lib/email": "export const emailConfigured = () => false;",
  "@/lib/turnstile": "export const verifyTurnstile = async () => 'ok';",
  "next/cache": "export const unstable_cache = (fn) => fn; export const revalidateTag = () => {}; export const revalidatePath = () => {};",
  "next/headers": "export const headers = async () => new Headers({ 'x-forwarded-for': '192.0.2.1' });",
};
registerHooks({
  resolve(specifier, context, next) {
    if (STAND_INS[specifier]) return { url: `data:text/javascript,${encodeURIComponent(STAND_INS[specifier])}`, shortCircuit: true };
    if (specifier === "next/server") return next("next/server.js", context);
    if (specifier.startsWith("@/")) return next(new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href, context);
    return next(specifier, context);
  },
});

/** A database client that answers every query with answer({ table, op, row } or { rpc, args }). */
const fakeDb = (answer) => ({
  rpc: async (rpc, args) => answer({ rpc, args }),
  from: (table) => {
    const q = { table, op: "select" };
    const chain = new Proxy({}, {
      get: (_, method) => {
        if (method === "then") return (yes, no) => Promise.resolve(answer(q)).then(yes, no);
        return (...args) => {
          if (method === "insert" || method === "update") Object.assign(q, { op: method, row: args[0] });
          if (method === "select" && args[1]?.count) q.op = "count";
          return chain;
        };
      },
    });
    return chain;
  },
});
/** Runs fn with console.error collected instead of printed. */
async function quietly(fn) {
  const [real, lines] = [console.error, []];
  console.error = (...a) => lines.push(a.join(" "));
  try {
    return { result: await fn(), lines };
  } finally {
    console.error = real;
  }
}
const visitor = { headers: new Headers({ "x-forwarded-for": "192.0.2.1" }), cookies: { get: () => undefined } };

test("visitor limits: refused when the count can't be kept", async () => {
  const { withinLimit } = await import("../lib/rate-limit.ts");
  const env = process.env.NODE_ENV;
  const ask = () => withinLimit(visitor, "congrats", 60, 600);
  try {
    world.service = null;
    process.env.NODE_ENV = "production";
    assert.equal(await ask(), false, "no server key in production");
    process.env.NODE_ENV = "development";
    assert.equal(await ask(), true, "no server key on a developer's computer");
    process.env.NODE_ENV = "production";
    for (const [data, allowed] of [[true, true], [false, false], [null, false]]) {
      world.service = fakeDb(() => ({ data, error: null }));
      assert.equal(await ask(), allowed, String(data));
    }
    world.service = fakeDb(() => ({ data: null, error: { message: "function not found" } }));
    const { result, lines } = await quietly(ask);
    assert.equal(result, false, "the count failed");
    assert.match(lines.join(), /congrats: function not found/);
  } finally {
    process.env.NODE_ENV = env;
  }
});

test("congrats are counted by the server's own client, or not at all", async () => {
  const { POST } = await import("../app/api/achievements/[id]/congrats/route.ts");
  const props = { params: Promise.resolve({ id: "11111111-1111-4111-8111-111111111111" }) };
  const env = process.env.NODE_ENV;
  world.client = fakeDb(() => assert.fail("the visitor's client was used"));
  try {
    process.env.NODE_ENV = "development"; // the limit lets a call through here without a server key
    world.service = null;
    assert.equal((await POST(visitor, props)).status, 503);
    const calls = [];
    world.service = fakeDb((q) => (calls.push(q.rpc), { data: q.rpc === "send_congrats" ? 7 : true, error: null }));
    const res = await POST(visitor, props);
    assert.deepEqual([res.status, await res.json(), calls], [200, { count: 7 }, ["take_rate_limit", "send_congrats"]]);
  } finally {
    process.env.NODE_ENV = env;
  }
});

test("access requests stop when the daily limit can't be checked", async () => {
  const { requestAccess } = await import("../app/admin/request-access/actions.ts");
  const form = new FormData();
  for (const [k, v] of Object.entries({ fullName: "Test Person", email: "test.person@northsouth.edu", password: "a long enough password" })) form.set(k, v);
  const run = async (broken) => {
    const asked = [];
    world.service = fakeDb((q) => {
      asked.push(`${q.op} ${q.table}`);
      return q.op === broken ? { data: null, count: null, error: { message: "no such table" } } : { data: null, count: 0, error: null };
    });
    return { ...(await quietly(() => requestAccess(undefined, form))), asked };
  };
  for (const broken of ["count", "insert"]) {
    const { result, lines, asked } = await run(broken);
    assert.match(result.error, /^Requests are switched off right now/, broken);
    assert.match(lines.join(), /no such table/);
    assert.ok(asked.every((a) => a.endsWith("admin_request_attempts")), `${broken}: nothing else is touched`);
  }
});

test("waiting room: asking again stops after three requests in a day, and sends no email", async () => {
  const { askAgain } = await import("../app/admin/waiting/actions.ts");
  world.user = { id: "u1", email: "test.person@northsouth.edu" };
  const run = async (count, error = null) => {
    const saved = [];
    world.mail.length = 0;
    world.client = fakeDb((q) => {
      if (q.op === "count") return { count, error };
      if (q.op === "insert") return saved.push(q.row), { error: null };
      return { data: { email: "test.person@northsouth.edu", full_name: "Test Person", member_id: null, designation: null, status: "withdrawn" }, error: null };
    });
    const { result } = await quietly(() => askAgain(undefined, new FormData()));
    return { error: result.error, saved: saved.length, mailed: world.mail.length };
  };
  assert.deepEqual(await run(2), { error: undefined, saved: 1, mailed: 1 });
  for (const full of [3, 10]) {
    const r = await run(full);
    assert.match(r.error, /asked a few times today/);
    assert.deepEqual([r.saved, r.mailed], [0, 0]);
  }
  const broken = await run(null, { message: "timeout" });
  assert.match(broken.error, /Try again later/);
  assert.deepEqual([broken.saved, broken.mailed], [0, 0]);
});

test("sign-in links are only accepted from this site's own pages", async () => {
  const ask = (origin) => ({ headers: new Headers(origin === null ? {} : { origin }), nextUrl: new URL("https://nsusc.org/api/admin/confirm"), json: async () => ({}) });
  assert.equal(sameOrigin(ask("https://nsusc.org")), true);
  for (const bad of [null, "", "null", "not an address", "https://evil.example", "https://nsusc.org.evil.example", "https://nsusc.org:8443"]) assert.equal(sameOrigin(ask(bad)), false, String(bad));
  for (const route of ["confirm", "welcome"]) {
    const { POST } = await import(`../app/api/admin/${route}/route.ts`);
    assert.equal((await POST(ask("null"))).status, 403, route);
    assert.equal((await POST(ask("https://nsusc.org"))).status, 400, `${route}: past the check, then stopped by the empty body`);
  }
});

// Unit tests for the security helpers. Run: node --test security/
// (Node 24 runs the .ts files directly; these helpers have no runtime imports.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "../lib/admin/access.ts";
import { sniffImage, sniffVideo } from "../lib/file-signature.ts";
import { stripPrivate, MEMBER_COLUMNS, PLAYER_COLUMNS, ALUMNI_COLUMNS } from "../lib/data/public-columns.ts";
import { contactRow } from "../lib/contacts.ts";
import { gateFor } from "../lib/admin/gate.ts";
import { clientIp, lockoutKey } from "../lib/admin/lockout.ts";
import { httpsUrl } from "../lib/safe-url.ts";
import { INACTIVITY_LIMIT_MS, inactivityCookie, isIdle } from "../lib/supabase/cookies.ts";
import { uploadKey } from "../lib/upload-key.ts";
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

test("signed out after 60 minutes away, whatever happened to the cookie", () => {
  const now = Date.parse("2026-12-24T12:00:00Z");
  const ago = (min) => String(now - min * 60_000);
  const signedIn = (min) => [{ method: "password", timestamp: (now - min * 60_000) / 1000 }];
  assert.equal(isIdle(ago(59), signedIn(600), now), false, "active a moment ago, signed in this morning");
  assert.equal(isIdle(ago(61), signedIn(600), now), true, "away for 61 minutes");
  assert.equal(isIdle(undefined, signedIn(600), now), true, "the cookie is gone: an old sign-in is not activity");
  assert.equal(isIdle(undefined, signedIn(5), now), false, "just signed in through a link, no cookie yet");
  assert.equal(isIdle(ago(5000), signedIn(1), now), false, "an old cookie doesn't end a new sign-in");
  assert.equal(isIdle(ago(5000), [...signedIn(300), { method: "totp", timestamp: now / 1000 - 60 }], now), false, "the newest step counts");
  for (const bad of ["", "x", "NaN", "-5", "0", String(now + 3600_000)]) assert.equal(isIdle(bad, signedIn(600), now), true, `cookie "${bad}"`);
  for (const bad of [undefined, null, "password", ["password"], [null], [{ timestamp: "9" }]]) assert.equal(isIdle(undefined, bad, now), true, "nothing to go by: signed out");
  assert.ok(inactivityCookie().maxAge * 1000 > INACTIVITY_LIMIT_MS * 24, "the cookie outlives the limit, or the limit never applies");
  assert.equal(inactivityCookie().httpOnly, true);
});

test("the admin has the full content policy, enforced", async () => {
  const { default: config } = await import("../next.config.mjs");
  const rules = await config.headers();
  const matches = (source, path) => new RegExp(`^${source.replace("/:path*", "(?:/.*)?")}$`).test(path);
  const policy = (path, key) => rules.filter((r) => matches(r.source, path)).flatMap((r) => r.headers).filter((h) => h.key === key).at(-1)?.value;
  for (const path of ["/", "/about", "/admin", "/admin/login", "/admin/dashboard/launch"]) {
    assert.match(policy(path, "Content-Security-Policy") ?? "", /script-src[^;]*'self'/, path);
    assert.equal(policy(path, "Content-Security-Policy-Report-Only"), undefined, path);
  }
});

test("a section only deletes its own uploads", () => {
  const base = "https://media.nsusc.org";
  assert.equal(uploadKey(`${base}/events/a1.webp`, base, "events"), "events/a1.webp");
  assert.equal(uploadKey(`${base}/events/a1.webp`, `${base}/`, "events"), "events/a1.webp");
  for (const other of [`${base}/members/a1.webp`, `${base}/events/../members/a1.webp`, `${base}/eventsx/a.webp`, `${base}.evil.example/events/a.webp`, "/images/crest.png", "", null, undefined])
    assert.equal(uploadKey(other, base, "events"), null, String(other));
});

test("same-origin check: anything unclear is a no, never an error", () => {
  const from = (origin) => ({ headers: new Headers(origin === undefined ? {} : { origin }), nextUrl: new URL("https://nsusc.org/api/admin/confirm") });
  assert.equal(sameOrigin(from("https://nsusc.org")), true);
  for (const bad of [undefined, "null", "", "https://evil.example", "https://nsusc.org.evil.example", "not a url"]) assert.equal(sameOrigin(from(bad)), false, String(bad));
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

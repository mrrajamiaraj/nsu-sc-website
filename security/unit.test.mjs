// Unit tests for the security helpers. Run: node --test security/
// (Node 24 runs the .ts files directly; these helpers have no runtime imports.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "../lib/admin/access.ts";
import { sniffImage, sniffVideo } from "../lib/file-signature.ts";
import { stripPrivate } from "../lib/data/public-columns.ts";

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
  const [row] = stripPrivate([{ id: 1, name: "A", email: "a@b.c", phone: "01700000000", whatsapp: "x", facebook: "f" }]);
  assert.deepEqual(row, { id: 1, name: "A", facebook: "f" });
});

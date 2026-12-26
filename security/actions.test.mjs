// The admin's server code, run for real against stand-ins (app-harness.mjs): made-up accounts and
// records, both sides of each rule. Run: node --test security/actions.test.mjs
import { beforeEach, test } from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import sharp from "sharp";
import { fakeDb, signIn, world } from "./app-harness.mjs";

const events = await import("../app/admin/dashboard/events/actions.ts");
const achievements = await import("../app/admin/dashboard/achievements/actions.ts");
const about = await import("../app/admin/dashboard/about/actions.ts");
const teams = await import("../app/admin/dashboard/teams/actions.ts");
const officials = await import("../app/admin/dashboard/teams/officials-actions.ts");
const team = await import("../app/admin/dashboard/team/actions.ts");
const reset = await import("../app/admin/reset-password/actions.ts");
const { requestAccess } = await import("../app/admin/request-access/actions.ts");
const { askAgain } = await import("../app/admin/waiting/actions.ts");
const { isLeakedPassword } = await import("../lib/leaked-password.ts");
const { withinLimit } = await import("../lib/rate-limit.ts");
const { uploadImage } = await import("../lib/storage.ts");
const { getCutoutFrames, getHeadFrames, getImageRatios } = await import("../lib/data/cutouts.ts");
const { dhakaDay } = await import("../lib/data/cache.ts");
const { getAdminSession } = await import("../lib/admin/session.ts");
const { useSitePath } = await import("../lib/use-site-path.ts");
const portrait = await import("../app/api/portrait/[size]/[folder]/[file]/route.ts");
const session = await import("../app/api/admin/session/route.ts");
const confirm = await import("../app/api/admin/confirm/route.ts");
const welcome = await import("../app/api/admin/welcome/route.ts");
const congrats = await import("../app/api/achievements/[id]/congrats/route.ts");

const url = (path) => `https://media.test/${path}`;
const form = (o) => Object.entries(o).reduce((f, [k, v]) => (f.append(k, v), f), new FormData());
const admin = (o) => ({ user_id: "me", role: "admin", permissions: {}, squad_ids: [], series_ids: [], expires_at: null, deactivated_at: null, full_name: "Test Admin", ...o });
const post = (path, body, origin = "https://nsusc.org") => {
  const nextUrl = new URL(path, "https://nsusc.org");
  const jar = world.cookies;
  return { headers: new Headers(origin === null ? {} : { origin }), nextUrl, json: async () => body, cookies: { get: (n) => (jar.has(n) ? { value: jar.get(n) } : undefined) } };
};

beforeEach(() => {
  world.cookies.clear();
  world.files.length = 0;
  world.mail.length = 0;
  world.headers = new Headers({ "x-forwarded-for": "192.0.2.1" });
  world.service = null;
});

// ---- How long pages are kept

test("pages are kept until midnight in Dhaka, never longer", () => {
  const at = (iso) => dhakaDay(Date.parse(iso));
  assert.equal(at("2026-12-26T18:00:00Z").left, 86405, "just after midnight: a whole day");
  assert.equal(at("2026-12-26T17:59:50Z").left, 15, "ten seconds before: just past midnight, not before it");
  assert.equal(at("2026-12-26T06:00:00Z").left, 12 * 3600 + 5, "noon");
  assert.equal(at("2026-12-26T18:00:00Z").day, at("2026-12-26T17:59:59Z").day + 1, "a new day begins at midnight there");
  assert.equal(at("2026-12-26T18:00:00Z").day, at("2026-12-27T17:59:59Z").day);
});

test("saving the Teams numbers refreshes the site texts, where they're kept", async () => {
  const keys = ["teams_stat_championships", "teams_stat_medals", "teams_stat_win_rate"];
  const db = fakeDb({ admins: [admin({ permissions: { teams: ["view", "edit"], site: ["view", "edit"] } })], site_content: keys.map((page_key) => ({ page_key, content: "1" })) });
  signIn({ sub: "me", db });
  globalThis.refreshedTags = [];
  const answer = await teams.updateTeamsStats(undefined, form({ championships: "2", medals: "3", winRate: "4%" }));
  assert.deepEqual(answer, { success: true });
  assert.ok(globalThis.refreshedTags.includes("site"));
});

// ---- Photos

// A see-through picture, 200 by 400, with one solid block where the person would be.
const cutout = async () => {
  const person = await sharp({ create: { width: 100, height: 300, channels: 4, background: { r: 0, g: 90, b: 90, alpha: 1 } } }).png().toBuffer();
  const image = await sharp({ create: { width: 200, height: 400, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: person, left: 40, top: 100 }]).png().toBuffer();
  return new File([image], "player.png", { type: "image/png" });
};

test("an uploaded photo is measured once and the result is saved", async () => {
  const db = fakeDb({ admins: [admin({ permissions: { media: ["view", "edit"] } })] });
  signIn({ sub: "me", db });
  const address = await uploadImage("members", await cutout());
  const [row, ...others] = db.tables.photo_frames;
  assert.equal(others.length, 0);
  assert.equal(address, url(row.path), "saved under the photo's own name");
  assert.equal(row.ratio, 0.5);
  for (const [k, v] of Object.entries({ x: 0.2, y: 0.25, w: 0.5, h: 0.75 })) assert.ok(Math.abs(row.frame[k] - v) < 0.02, `${k}: ${row.frame[k]}`);
  assert.ok(Math.abs(row.head.top - 0.25) < 0.02 && row.head.measured === false, "a block has no neck: estimated");

  await uploadImage("events", await cutout());
  assert.equal(db.tables.photo_frames.length, 1, "other sections' photos aren't framed by measurement");
});

test("a photo is still uploaded when its measurement can't be saved", async () => {
  const db = fakeDb({ admins: [admin({ permissions: { media: ["view", "edit"] } })] });
  const from = db.from;
  signIn({ sub: "me", db: { ...db, from: (t) => (t === "photo_frames" ? { insert: async () => ({ error: { message: "refused" } }) } : from(t)) } });
  const { error } = console;
  const said = [];
  console.error = (m) => said.push(m);
  try {
    assert.match(await uploadImage("alumni", await cutout()), /^https:\/\/media\.test\/alumni\/.+\.webp$/);
  } finally {
    console.error = error;
  }
  assert.match(said.join(), /no saved frame: refused/);
});

test("pages read saved measurements, and never take a failed read for none", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test";
  const { fetch } = globalThis;
  let answer;
  const asked = [];
  globalThis.fetch = async (u) => (asked.push(new URL(u)), answer(new URL(u)));
  try {
    const rows = [{ path: "members/a.webp", ratio: 0.5, frame: { x: 0.1 }, head: null }, ...Array.from({ length: 1200 }, (_, i) => ({ path: `players/${i}.webp`, ratio: 1, frame: null, head: null }))];
    answer = (u) => Response.json(rows.slice(Number(u.searchParams.get("offset") ?? 0)).slice(0, Number(u.searchParams.get("limit"))));
    const [mine, moved, unknown, last] = ["https://old.test/members/a.webp", "https://new.test/members/a.webp", "https://old.test/members/zz.webp", "https://old.test/players/1199.webp"];
    assert.deepEqual(await getCutoutFrames([mine, moved, unknown, "", last]), { [mine]: { x: 0.1 }, [moved]: { x: 0.1 } }, "nothing saved: left out, so it is drawn in the default frame");
    assert.deepEqual(await getHeadFrames([mine]), {});
    assert.deepEqual(await getImageRatios([mine, last]), { [mine]: 0.5, [last]: 1 }, "past the first thousand too");
    assert.ok(asked.every((u) => u.host === "db.test"), "no photo is fetched");

    answer = () => Response.json({ code: "PGRST205", message: "not there" }, { status: 404 });
    assert.deepEqual(await getCutoutFrames([mine]), {}, "before 0044: default frames");
    answer = () => Response.json({ code: "42501", message: "refused" }, { status: 401 });
    await assert.rejects(getCutoutFrames([mine]), /Database read failed/, "a failed read is an error, so the page keeps its last good copy");
  } finally {
    globalThis.fetch = fetch;
  }
});

test("portraits: only the club's own photos, and a busy storage is never remembered as a missing photo", async () => {
  const { fetch } = globalThis;
  const id = "00000000-0000-4000-8000-000000000001";
  const get = (size, folder, file) => portrait.GET(new Request("https://nsusc.org/"), { params: Promise.resolve({ size, folder, file }) });
  const photo = await cutout();
  let asked = [];
  let status = 200;
  globalThis.fetch = async (u) => (asked.push(String(u)), new Response(status === 200 ? photo : null, { status }));
  try {
    const made = await get("112", "members", `${id}.webp`);
    assert.equal(made.status, 200);
    assert.match(made.headers.get("cache-control"), /immutable/);
    const { width, height, format } = await sharp(Buffer.from(await made.arrayBuffer())).metadata();
    assert.deepEqual([width, height, format], [112, 112, "webp"]);
    assert.deepEqual(asked, [url(`members/${id}-w640.webp`)]);

    asked = [];
    for (const [size, folder, file] of [["113", "members", `${id}.webp`], ["112", "members", "x.webp"], ["112", "..", `${id}.webp`], ["112", "https://example.com", `${id}.webp`], ["112", "members", `${id}.webp?x=1`]])
      assert.equal((await get(size, folder, file)).status, 404, `${size}/${folder}/${file}`);
    assert.deepEqual(asked, [], "nothing is fetched for them");

    status = 404;
    assert.equal((await get("112", "members", `${id}.webp`)).status, 404);
    status = 503;
    await assert.rejects(get("112", "members", `${id}.webp`), /answered 503/);
  } finally {
    globalThis.fetch = fetch;
  }
});

test("Home is Home under the name Vercel's refresh gives it", () => {
  for (const [path, expected] of [["/", "/"], ["/index", "/"], ["/about", "/about"], ["/teams/index", "/teams/index"]]) {
    world.path = path;
    assert.equal(useSitePath(), expected);
  }
});

test("removing an event photo deletes that event's photo and nothing else", async () => {
  const mine = url("events/mine.webp");
  const db = fakeDb({
    admins: [admin({ permissions: { events: ["view", "edit"] }, series_ids: ["s1"] })],
    events: [
      { id: "e1", series_id: "s1", gallery: [mine, url("members/photo.webp")], gallery_captions: { [mine]: "Final" }, banner_image: null },
      { id: "e2", series_id: "s2", gallery: [url("events/theirs.webp")], gallery_captions: {}, banner_image: null },
    ],
  });
  const log = signIn({ sub: "me", db });
  for (const other of [url("events/theirs.webp"), url("members/captain.webp"), url("branding/logo.webp")]) await events.removeEventPhoto("e1", other);
  assert.deepEqual(world.files, [], "another record's file stays");
  assert.equal(log.length, 0, "and nothing is logged as removed");

  await events.removeEventPhoto("e1", url("members/photo.webp"));
  assert.deepEqual(world.files, [], "listed in the gallery but kept by another section: the file stays");

  await events.removeEventPhoto("e1", mine);
  assert.ok(world.files.includes("events/mine.webp") && world.files.every((k) => k.startsWith("events/mine")), "the photo and its smaller copies go");
  assert.deepEqual(db.tables.events[0].gallery, []);
  assert.deepEqual(db.tables.events[0].gallery_captions, {});
  await assert.rejects(events.removeEventPhoto("e2", url("events/theirs.webp")), /access/, "an event outside their series");
});

test("the achievement and About galleries follow the same rule", async () => {
  const db = fakeDb({
    admins: [admin({ permissions: { achievements: ["view", "edit"], site: ["view", "edit"] } })],
    achievements: [{ id: "a1", gallery: [url("achievements/cup.webp")] }],
    site_content: [{ page_key: "about_gallery", images: [url("about/crowd.webp")] }],
  });
  signIn({ sub: "me", db });
  await achievements.removeAchievementGalleryImage("a1", url("achievements/other.webp"));
  await about.removeAboutImage(url("events/poster.webp"));
  assert.deepEqual(world.files, []);
  await achievements.removeAchievementGalleryImage("a1", url("achievements/cup.webp"));
  await about.removeAboutImage(url("about/crowd.webp"));
  assert.ok(world.files.includes("achievements/cup.webp") && world.files.includes("about/crowd.webp"));
});

// ---- Squads

const player = { name: "Test Player", email: "player@example.com", phone: "", facebook: "", position: "Keeper", bio: "Plays in goal for the club.", gender: "" };

test("a squad's admin edits and deletes players of that squad only", async () => {
  const db = fakeDb({
    admins: [admin({ permissions: { teams: ["view", "edit", "delete"] }, squad_ids: ["t1"] })],
    players: [{ id: "p1", team_id: "t1", name: "One" }, { id: "p2", team_id: "t2", name: "Two" }],
  });
  const log = signIn({ sub: "me", db });
  assert.match((await teams.updatePlayer("t1", "p2", undefined, form(player))).error, /isn't in this squad/);
  await teams.deletePlayer("t1", "p2");
  assert.equal(db.tables.players.find((p) => p.id === "p2")?.name, "Two", "the other squad's player is untouched");
  assert.deepEqual(log, [], "and the log doesn't claim a change");
  await assert.rejects(teams.updatePlayer("t2", "p2", undefined, form(player)), /access/);

  await assert.rejects(teams.updatePlayer("t1", "p1", undefined, form(player)), { to: "/admin/dashboard/teams/t1/edit" });
  assert.equal(db.tables.players.find((p) => p.id === "p1").name, "Test Player");
  await teams.deletePlayer("t1", "p1");
  assert.deepEqual(db.tables.players.map((p) => p.id), ["p2"]);
  assert.deepEqual(log.map(([, a]) => a.p_action), ["UPDATE_PLAYER", "DELETE_PLAYER"]);
});

test("removing an official takes only their own photo", async () => {
  const db = fakeDb({
    admins: [admin({ permissions: { teams: ["view", "edit", "delete"] }, squad_ids: ["t1"] })],
    team_officials: [{ id: "o1", team_id: "t1", member_id: null, photo: url("officials/coach.webp") }, { id: "o2", team_id: "t2", member_id: null, photo: url("officials/other.webp") }],
  });
  signIn({ sub: "me", db });
  await officials.removeOfficial("t1", "o2");
  assert.deepEqual(world.files, []);
  await officials.removeOfficial("t1", "o1");
  assert.ok(world.files.includes("officials/coach.webp"));
  assert.deepEqual(db.tables.team_officials.map((o) => o.id), ["o2"]);
});

test("a save the database skipped isn't reported as saved", async () => {
  const stats = form({ championships: "10", medals: "20", winRate: "70%" });
  const tables = () => ({ admins: [admin({ permissions: { teams: ["view", "edit"] } })], site_content: ["championships", "medals", "win_rate"].map((k) => ({ page_key: `teams_stat_${k}`, content: "0" })) });
  signIn({ sub: "me", db: fakeDb(tables(), (table, action) => table === "site_content" && action === "update") });
  assert.match((await teams.updateTeamsStats(undefined, stats)).error, /Not saved/);
  const db = fakeDb(tables());
  signIn({ sub: "me", db });
  assert.deepEqual(await teams.updateTeamsStats(undefined, stats), { success: true });
  assert.equal(db.tables.site_content[0].content, "10");
});

// ---- Sessions

test("no access before the authenticator code, or after an hour away", async () => {
  const db = () => fakeDb({ admins: [admin({ role: "super_admin" })] });
  signIn({ sub: "me", aal: "aal1", db: db() });
  let s = await getAdminSession();
  assert.deepEqual([s.gate, s.access, s.role], ["needs-mfa", null, null]);

  signIn({ sub: "me", minutesAgo: 300, db: db() });
  s = await getAdminSession();
  assert.deepEqual([s.gate, s.user], ["signed-out", null], "signed in this morning, no sign of activity since");
  world.cookies.set("admin_last_active", String(Date.now() - 10 * 60_000));
  s = await getAdminSession();
  assert.deepEqual([s.gate, s.role, s.access.superAdmin], ["ok", "super_admin", true], "active ten minutes ago");
});

test("'still here' extends a live session and never revives an old one", async () => {
  const db = fakeDb({ admins: [admin()] });
  const call = (origin) => session.POST(post("/api/admin/session", null, origin));
  signIn({ sub: "me", minutesAgo: 300, db });
  assert.equal((await call()).status, 401);
  world.cookies.set("admin_last_active", String(Date.now() - 50 * 60_000));
  for (const origin of ["https://other.example", "null", null]) assert.equal((await call(origin)).status, 403);
  const res = await call();
  assert.equal(res.status, 200);
  assert.match(res.headers.get("set-cookie"), /admin_last_active=\d+;.*HttpOnly/i);
  signIn({ sub: null, db });
  assert.equal((await call()).status, 401);
});

test("a session left open can't change the password", async () => {
  const saved = [];
  const auth = { updateUser: async (u) => (saved.push(u), { error: null }) };
  const db = fakeDb({ admins: [admin()] });
  const chosen = form({ password: "four quiet unrelated words", confirmPassword: "four quiet unrelated words" });
  signIn({ sub: "me", minutesAgo: 300, db, auth });
  assert.match((await reset.updatePasswordAction(undefined, chosen)).error, /expired/);
  assert.equal(saved.length, 0);
  signIn({ sub: "me", db, auth });
  await assert.rejects(reset.updatePasswordAction(undefined, chosen), { to: "/admin/login" });
  assert.equal(saved.length, 1);
});

// ---- Whose password is it?

test("a password survives the confirmation link only in the browser that chose it", async () => {
  const tokens = { access_token: "a", refresh_token: "r" };
  for (const [route, body] of [[confirm, { token_hash: "t" }], [welcome, tokens]]) {
    const saved = [];
    let refuse = false;
    const ok = async () => ({ data: { user: { id: "u1" } }, error: null });
    const auth = { verifyOtp: ok, setSession: ok, updateUser: async (u) => (saved.push(u.password), { error: refuse ? { message: "no" } : null }) };
    const log = signIn({ sub: "u1", db: fakeDb({}), auth });

    world.cookies.set("nsusc_request", "u1");
    assert.deepEqual(await (await route.POST(post("/x", body))).json(), { ok: true, next: "/admin/waiting" });
    assert.equal(saved.length, 0, "same browser: kept");

    for (const other of [null, "someone-else"]) {
      if (other) world.cookies.set("nsusc_request", other);
      assert.deepEqual(await (await route.POST(post("/x", body))).json(), { ok: true, next: "/admin/reset-password" });
    }
    assert.equal(saved.length, 2, "another browser: replaced");
    assert.ok(new Set(saved).size === 2 && saved.every((p) => p.length >= 40 && p.length <= 72));

    refuse = true;
    assert.equal((await route.POST(post("/x", body))).status, 500);
    assert.deepEqual(log.at(-1), ["signOut", { scope: "local" }], "couldn't replace it: nobody stays signed in");
    for (const origin of ["null", null, "https://other.example"]) assert.equal((await route.POST(post("/x", body, origin))).status, 403);
  }
});

const request = (email) => form({ fullName: "Test Person", email, password: "four quiet unrelated words", memberId: "", designation: "", reason: "" });
function accountService(tables, existing = []) {
  const calls = [];
  const db = fakeDb({ admin_requests: [], admin_invites: [], admin_request_attempts: [], admins: [], ...tables });
  const users = [...existing];
  return Object.assign(db, {
    calls,
    auth: {
      admin: {
        generateLink: async ({ email }) => {
          const user = users.find((u) => u.email === email) ?? { id: "new", email, created_at: new Date().toISOString() };
          return { data: { user, properties: { hashed_token: "h" } }, error: null };
        },
        listUsers: async () => ({ data: { users } }),
        getUserById: async () => ({ data: { user: null } }),
        updateUserById: async (id, u) => (calls.push(["password", id, u.password]), { error: null }),
        inviteUserByEmail: async (email) => (calls.push(["invite", email]), { error: null }),
        deleteUser: async (id) => (calls.push(["delete", id]), { error: null }),
      },
    },
  });
}

test("asking for access: exact emails, open invitations, the daily limit", async () => {
  signIn({ sub: null, db: fakeDb({}) });
  world.service = accountService({
    admin_requests: [{ id: "r1", email: "rahim.khan@northsouth.edu", status: "pending" }],
    admin_invites: [{ id: "i1", email: "invited@northsouth.edu", accepted_at: null, revoked_at: null, expires_at: "2999-01-01" }],
  });
  assert.match((await requestAccess(undefined, request("rahim.khan@northsouth.edu"))).error, /already waiting/);
  assert.match((await requestAccess(undefined, request("invited@northsouth.edu"))).error, /already waiting/, "their invitation link keeps working");
  assert.ok((await requestAccess(undefined, request("rahim%@northsouth.edu"))).done, "% is a character, not a search");
  assert.equal(world.cookies.get("nsusc_request"), "new");
  assert.match((await requestAccess(undefined, request("fourth@northsouth.edu"))).error, /Too many/);
  assert.equal(world.service.tables.admin_request_attempts.length, 3, "a refused try doesn't push the limit further out");
});

test("asking for access with an address that already has an account: not this browser's password", async () => {
  signIn({ sub: null, db: fakeDb({}) });
  world.service = accountService({}, [{ id: "old", email: "someone@northsouth.edu", created_at: "2026-01-01T00:00:00Z" }]);
  assert.ok((await requestAccess(undefined, request("someone@northsouth.edu"))).done);
  assert.equal(world.cookies.has("nsusc_request"), false);
});

test("an invitation cancels a password someone else set on the address", async () => {
  const db = fakeDb({ admins: [admin({ role: "super_admin" })], admin_invites: [] });
  signIn({ sub: "me", db });
  const invite = (email) => team.inviteAdmin(undefined, form({ email, fullName: "", role: "admin", perm: "events:view" }));
  world.service = accountService({}, [{ id: "early", email: "new.admin@example.com", email_confirmed_at: null }, { id: "real", email: "member@example.com", email_confirmed_at: "2026-01-01" }]);
  const first = await invite("new.admin@example.com");
  assert.ok(first.done, first.error);
  assert.deepEqual(world.service.calls.map((c) => c[0]), ["password", "invite"], "before the invitation goes out");
  assert.equal(world.service.calls[0][1], "early");
  world.service.calls.length = 0;
  await invite("member@example.com");
  assert.deepEqual(world.service.calls.map((c) => c[0]), ["invite"], "a confirmed account keeps its password");
});

test("waiting room: three requests a day per account, withdrawn ones included", async () => {
  const hoursAgo = (h) => new Date(Date.now() - h * 3600_000).toISOString();
  const run = async (hours, refuse = false) => {
    world.mail.length = 0;
    const db = fakeDb({ admin_requests: hours.map((h, i) => ({ id: `r${i}`, user_id: "me", email: "test.person@northsouth.edu", full_name: "Test Person", member_id: null, designation: null, status: "withdrawn", created_at: hoursAgo(h) })) });
    if (refuse) {
      const from = db.from;
      db.from = (table) => {
        const q = from(table);
        const select = q.select;
        q.select = (c, o) => (o?.count ? { eq: () => ({ gte: async () => ({ count: null, error: { message: "timeout" } }) }) } : select(c, o));
        return q;
      };
    }
    signIn({ sub: "me", aal: "aal1", db });
    const { error } = await askAgain(undefined, new FormData());
    return { error, added: db.tables.admin_requests.length - hours.length };
  };
  assert.deepEqual(await run([1, 2]), { error: undefined, added: 1 });
  assert.deepEqual(await run([1, 30, 40, 50]), { error: undefined, added: 1 }, "older ones don't count");
  const full = await run([1, 2, 3]);
  assert.match(full.error, /asked a few times today/);
  assert.equal(full.added, 0);
  assert.equal(world.mail.length, 0, "and nobody is emailed");
  const unknown = await run([1], true);
  assert.match(unknown.error, /Try again later/);
  assert.equal(unknown.added, 0, "couldn't count: nothing is saved");
});

// ---- Leaked passwords

/** Plays the list: `leaked` maps passwords to how often they were seen. Records what was asked. */
function leakList(leaked, asked = []) {
  const sha1 = (p) => createHash("sha1").update(p).digest("hex").toUpperCase();
  world.leaks = (url, init) => {
    asked.push({ url, init });
    const prefix = url.split("/").at(-1);
    const hits = Object.entries(leaked).filter(([p]) => sha1(p).startsWith(prefix)).map(([p, n]) => `${sha1(p).slice(5)}:${n}`);
    return new Response(["0000000000000000000000000000000000A:12", ...hits].join("\r\n"));
  };
  return { asked, sha1 };
}

test("leaked passwords: found by five characters of the hash, allowed when the list is down", async () => {
  const { asked, sha1 } = leakList({ "password1234": 443416, "only padding here": 0 });
  try {
    assert.equal(await isLeakedPassword("password1234"), true);
    assert.equal(await isLeakedPassword("only padding here"), false, "a count of 0 is padding");
    assert.equal(await isLeakedPassword("four quiet unrelated words"), false);
    assert.equal(asked[0].url, `https://api.pwnedpasswords.com/range/${sha1("password1234").slice(0, 5)}`);
    assert.ok(!JSON.stringify(asked).includes("password1234") && !JSON.stringify(asked).includes(sha1("password1234").slice(5)), "neither the password nor its full hash leaves");
    const quiet = console.error;
    console.error = () => {};
    try {
      world.leaks = () => new Response("busy", { status: 503 });
      assert.equal(await isLeakedPassword("password1234"), false);
      world.leaks = () => { throw new Error("offline"); };
      assert.equal(await isLeakedPassword("password1234"), false);
    } finally {
      console.error = quiet;
    }
  } finally {
    world.leaks = null;
  }
});

test("a leaked password is refused by the request and reset forms, and nothing is saved", async () => {
  leakList({ "password1234": 443416 });
  try {
    signIn({ sub: null, db: fakeDb({}) });
    world.service = accountService({});
    const refused = await requestAccess(undefined, form({ fullName: "Test Person", email: "leaky@northsouth.edu", password: "password1234", memberId: "", designation: "", reason: "" }));
    assert.match(refused.fieldErrors.password, /data leak/);
    assert.deepEqual([world.service.tables.admin_requests.length, world.service.tables.admin_request_attempts.length], [0, 0], "and it doesn't use up a request");
    assert.ok((await requestAccess(undefined, request("leaky@northsouth.edu"))).done, "another password goes through");

    const saved = [];
    signIn({ sub: "me", db: fakeDb({ admins: [admin()] }), auth: { updateUser: async (u) => (saved.push(u), { error: null }) } });
    assert.match((await reset.updatePasswordAction(undefined, form({ password: "password1234", confirmPassword: "password1234" }))).error, /data leak/);
    assert.equal(saved.length, 0);
  } finally {
    world.leaks = null;
  }
});

// ---- Counters

test("visitor limits: refused when the count can't be kept", async () => {
  const env = process.env.NODE_ENV;
  const ask = () => withinLimit(post("/x"), "test", 60, 600);
  const answer = (data, error = null) => (world.service = { rpc: async () => ({ data, error }) });
  try {
    process.env.NODE_ENV = "production";
    assert.equal(await ask(), false, "no server key");
    for (const [data, allowed] of [[true, true], [false, false], [null, false]]) {
      answer(data);
      assert.equal(await ask(), allowed, String(data));
    }
    answer(null, { message: "function not found" });
    assert.equal(await ask(), false, "the count failed");
    process.env.NODE_ENV = "development";
    world.service = null;
    assert.equal(await ask(), true, "a developer's computer without a key");
  } finally {
    if (env === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = env;
  }
});

test("congrats go through the server's own key", async () => {
  const id = "11111111-1111-4111-8111-111111111111";
  signIn({ sub: null, db: fakeDb({}) });
  const send = () => congrats.POST(post("/x"), { params: Promise.resolve({ id }) });
  assert.equal((await send()).status, 503, "no key: refused, not sent as a visitor");
  const called = [];
  world.service = { rpc: async (name) => (called.push(name), { data: name === "send_congrats" ? 5 : true, error: null }) };
  assert.deepEqual(await (await send()).json(), { count: 5 });
  assert.deepEqual(called, ["take_rate_limit", "send_congrats"]);
});

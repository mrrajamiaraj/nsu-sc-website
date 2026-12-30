// Database rules regression test (security/REPORT.md, S-01, S-10, S-13). Replays every file in
// supabase/migrations on an in-memory Postgres (PGlite) with stand-ins for Supabase's own
// schemas (auth, storage, roles), then docs/proposals/RUN-ALL.sql, and checks the rules as a
// visitor (anon), a signed-in non-admin and an admin. Nothing touches the real database.
// Run: node security/db-rules.mjs
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const dir = join(root, "supabase", "migrations");
const db = new PGlite();
const ADMIN = "2ae58e27-97fc-48e4-ac0c-6a06ebf5471b";
const OTHER = "11111111-1111-1111-1111-111111111111";

await db.exec(`
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; create schema storage; create schema extensions;
create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function auth.role() returns text language sql stable as $$ select nullif(current_setting('request.jwt.claim.role', true), '') $$;
create table storage.buckets (id text primary key, name text, public boolean);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
grant usage on schema public, auth, storage to anon, authenticated, service_role;
grant execute on all functions in schema auth to anon, authenticated, service_role;
grant select, insert, update, delete on storage.objects to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
insert into auth.users values ('${ADMIN}', 'admin@example.com', now()), ('${OTHER}', 'other@example.com', now());
select set_config('app.first_admin_email', 'admin@example.com', false);
`);

const files = readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
// Production order: migrations up to 0035, then RUN-ALL.sql, then 0036 and later.
const LATER = "0036";
async function applyFile(f) {
  try {
    await db.exec(readFileSync(join(dir, f), "utf8").replace(/create extension[^;]*;/gi, ""));
  } catch (e) {
    console.error(`FAILED in ${f}: ${e.message}`);
    process.exit(1);
  }
}
for (const f of files.filter((f) => f < LATER)) {
  if (f.startsWith("0034")) {
    // Production also has the original lockout RPCs (an untracked migration) and real contact data.
    await db.exec(`
      create or replace function public.admin_check_lockout() returns table(locked_until timestamptz) language sql security definer set search_path to 'public' as $$ select locked_until from admin_security where id = 1; $$;
      create or replace function public.admin_record_login_result(p_success boolean, p_actor_label text) returns void language plpgsql security definer set search_path to 'public' as $$ begin null; end; $$;
      insert into admin_security (id, failed_attempts) values (1, 0) on conflict do nothing;
      update members set email = 'm' || left(id::text, 4) || '@example.com', phone = ' 0171' || left(id::text, 4) || ' ';
      update members set email = '' where ctid = (select min(ctid) from members);
      update players set phone = '0181' || left(id::text, 4);
      insert into alumni_class_years (id, label, sort_order) values ('22222222-2222-2222-2222-222222222222', '2020-2023', 0) on conflict do nothing;
      insert into alumni (name, tier, class_year_id, phone) values ('Alum One', 'Executive', (select id from alumni_class_years limit 1), '01911111111');
    `);
  }
  await applyFile(f);
}
console.log(`applied ${files.filter((f) => f < LATER).length} migrations`);
let failures = 0;
const ok = (cond, label) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}`);
  if (!cond) failures++;
};
// Signed-in accounts have entered their authenticator code (aal2) unless a check says otherwise.
async function as(role, sub, sql, claims = { aal: "aal2" }) {
  await db.exec(`reset role; select set_config('request.jwt.claims', '${role === "authenticated" ? JSON.stringify(claims) : ""}', false); select set_config('request.jwt.claim.sub', '${sub ?? ""}', false); select set_config('request.jwt.claim.role', '${role}', false); set role ${role};`);
  try {
    const r = await db.query(sql);
    return { rows: r.rows, affected: r.affectedRows ?? 0 };
  } catch (e) {
    return { error: e.message };
  } finally {
    await db.exec("reset role; select set_config('request.jwt.claims', '', false);");
  }
}
const one = async (sql) => (await db.query(sql)).rows[0];

// Data moved
const counts = await one(`select
  (select count(*) from contact_details where person_type='member' and email is not null)::int as m_email,
  (select count(*) from contact_details where person_type='member' and phone is not null)::int as m_phone,
  (select count(*) from contact_details where person_type='player' and email is not null)::int as p_email,
  (select count(*) from contact_details where person_type='player' and phone is not null)::int as p_phone,
  (select count(*) from contact_details where person_type='alumni' and phone is not null)::int as a_phone,
  (select count(*) from members)::int as members, (select count(*) from players)::int as players`);
console.log("moved:", counts);
ok(counts.m_email === counts.members - 1 && counts.m_phone === counts.members, "every member email/phone copied (empty email skipped)");
ok(counts.p_email === counts.players && counts.p_phone === counts.players, "every player email/phone copied");
ok(counts.a_phone === 1, "alumni phone copied");
ok((await one(`select phone from contact_details where person_type='member' limit 1`)).phone.startsWith("0171"), "values trimmed");
ok(Number((await one(`select count(*) c from information_schema.columns where table_schema='public' and table_name in ('members','players','alumni') and column_name in ('email','phone','whatsapp','show_phone_publicly')`)).c) === 0, "old columns dropped");

// The pending proposals on top (they rely on 0034); the checks below see the final state.
try {
  // Foreign keys off for this part only: the blog stories point at real achievements that the
  // test database doesn't have.
  await db.exec("set session_replication_role = replica;");
  await db.exec(readFileSync(join(root, "docs", "proposals", "RUN-ALL.sql"), "utf8"));
  await db.exec("set session_replication_role = origin;");
  console.log("applied docs/proposals/RUN-ALL.sql");
} catch (e) {
  console.error(`FAILED in RUN-ALL.sql: ${e.message}`);
  process.exit(1);
}
for (const f of files.filter((f) => f >= LATER)) await applyFile(f);
console.log(`then ${files.filter((f) => f >= LATER).length} later migration(s)`);

// Anon
let r = await as("anon", null, "select email from members limit 1");
ok(r.error && /email/.test(r.error), "anon: members?select=email fails");
r = await as("anon", null, "select phone from alumni limit 1");
ok(r.error && /phone/.test(r.error), "anon: alumni?select=phone fails");
r = await as("anon", null, "select * from contact_details");
ok(r.rows && r.rows.length === 0, "anon: no contact rows while nobody opted in");
await db.exec(`update contact_details set show_publicly = true where (person_type, person_id) = (select person_type, person_id from contact_details where person_type='member' limit 1)`);
r = await as("anon", null, "select * from contact_details");
ok(r.rows && r.rows.length === 1, "anon: sees exactly the one opted-in row");
r = await as("anon", null, "select count(*)::int c from members");
ok(r.rows && r.rows[0].c > 0, "anon: active panel members still readable");
r = await as("anon", null, "select count(*)::int c from teams");
ok(r.rows && r.rows[0].c > 0, "anon: teams still readable");
for (const sql of [
  "insert into teams (name, description) values ('x', 'x')",
  "insert into contact_details (person_type, person_id, email) values ('member', gen_random_uuid(), 'x@y.z')",
  "select public.is_admin()",
  "select public.admin_check_lockout('" + "a".repeat(64) + "')",
  "select public.admin_record_login_result('" + "a".repeat(64) + "', false, 'x')",
  "select public.reorder_sponsors('x', array[]::uuid[])",
  "select public.activate_panel(gen_random_uuid())",
  "select * from admin_security",
  "select * from admins",
  "select public.clap_blog_post(gen_random_uuid())",
  "select public.send_congrats(gen_random_uuid())",
]) {
  r = await as("anon", null, sql);
  ok(Boolean(r.error), `anon refused: ${sql.slice(0, 60)}  (${r.error?.slice(0, 50)})`);
}

// Phones of the active panel are public (0039); nothing else about a private row is.
const hidden = await one(`select c.person_id id, c.phone from contact_details c join members m on m.id = c.person_id join panels p on p.id = m.panel_id where c.person_type = 'member' and p.is_active and not c.show_publicly and c.phone is not null limit 1`);
r = await as("anon", null, `select public.panel_member_phone('${hidden.id}') phone`);
ok(r.rows && r.rows[0].phone === hidden.phone, "anon: reads an active panel member's phone");
r = await as("anon", null, `select * from contact_details where person_id = '${hidden.id}'`);
ok(r.rows && r.rows.length === 0, "anon: ...but not their email or WhatsApp");
for (const type of ["player", "alumni"]) {
  const other = await one(`select person_id id from contact_details where person_type = '${type}' and phone is not null limit 1`);
  r = await as("anon", null, `select public.panel_member_phone('${other.id}') phone`);
  ok(r.rows && r.rows[0].phone === null, `anon: no phone for a ${type === "player" ? "player" : "past alumnus"}`);
}
// A hidden member (0045) is off the public site: no row, no phone. Admins still have the record.
await db.exec(`update members set is_hidden = true where id = '${hidden.id}'`);
r = await as("anon", null, `select id from members where id = '${hidden.id}'`);
ok(r.rows && r.rows.length === 0, "anon: a hidden member can't be read");
r = await as("anon", null, `select public.panel_member_phone('${hidden.id}') phone`);
ok(r.rows && r.rows[0].phone === null, "anon: no phone for a hidden member");
r = await as("authenticated", OTHER, `select id from members where id = '${hidden.id}'`);
ok(r.rows && r.rows.length === 0, "non-admin: a hidden member can't be read");
r = await as("authenticated", ADMIN, `select id from members where id = '${hidden.id}'`);
ok(r.rows && r.rows.length === 1, "admin: still sees a hidden member");
await db.exec(`update members set is_hidden = false where id = '${hidden.id}'`);
r = await as("anon", null, `select id from members where id = '${hidden.id}'`);
ok(r.rows && r.rows.length === 1, "anon: a member shown again is back");
// Alumni phones are public too (0040), through their own function only.
const alum = await one(`select person_id id, phone from contact_details where person_type = 'alumni' and phone is not null limit 1`);
r = await as("anon", null, `select public.alumnus_phone('${alum.id}') phone`);
ok(r.rows && r.rows[0].phone === alum.phone, "anon: reads an alumnus's phone");
r = await as("anon", null, `select * from contact_details where person_id = '${alum.id}'`);
ok(r.rows && r.rows.length === 0, "anon: ...but not their contact row");
for (const type of ["player", "member"]) {
  const other = await one(`select person_id id from contact_details where person_type = '${type}' and phone is not null limit 1`);
  r = await as("anon", null, `select public.alumnus_phone('${other.id}') phone`);
  ok(r.rows && r.rows[0].phone === null, `anon: alumnus_phone gives nothing for a ${type}`);
}
await db.exec(`
  insert into panels (id, name, is_active) values ('33333333-3333-4333-8333-333333333333', 'Past panel', false);
  insert into members (id, panel_id, name, tier) values ('44444444-4444-4444-8444-444444444444', '33333333-3333-4333-8333-333333333333', 'Past Member', 'General');
  insert into contact_details (person_type, person_id, phone) values ('member', '44444444-4444-4444-8444-444444444444', '01700000000');`);
r = await as("anon", null, "select public.panel_member_phone('44444444-4444-4444-8444-444444444444') phone");
ok(r.rows && r.rows[0].phone === null, "anon: no phone for a past panel's member");
await db.exec("delete from members where id = '44444444-4444-4444-8444-444444444444'; delete from panels where id = '33333333-3333-4333-8333-333333333333';");

// Non-admin signed-in account
r = await as("authenticated", OTHER, "select count(*)::int c from admins");
ok(r.rows && r.rows[0].c === 0, "non-admin: the admin list is empty to them");
r = await as("authenticated", OTHER, "select public.is_admin() a");
ok(r.rows && r.rows[0].a === false, "non-admin: is_admin() is false");
for (const t of ["achievements", "alumni", "alumni_class_years", "blog_posts", "event_series", "events", "members", "panels", "players", "registration_settings", "site_content", "sponsors", "team_staff", "teams", "contact_details"]) {
  const u = await as("authenticated", OTHER, `update ${t} set ${t === "contact_details" ? "email = email" : t === "registration_settings" ? "is_open = is_open" : t === "site_content" ? "page_key = page_key" : t === "team_staff" ? "team_id = team_id" : "id = id"}`);
  const d = await as("authenticated", OTHER, `delete from ${t}`);
  ok(!u.error && u.affected === 0 && !d.error && d.affected === 0, `non-admin: can't update or delete ${t}${u.error ? " (" + u.error + ")" : ""}`);
}
r = await as("authenticated", OTHER, "insert into teams (name, description) values ('x', 'x')");
ok(Boolean(r.error), "non-admin: insert into teams refused");
r = await as("authenticated", OTHER, "insert into contact_details (person_type, person_id, email) values ('member', gen_random_uuid(), 'x@y.z')");
ok(Boolean(r.error), "non-admin: insert into contact_details refused");
r = await as("authenticated", OTHER, "insert into storage.objects (bucket_id, name) values ('media', 'x.png')");
ok(Boolean(r.error), "non-admin: upload to media refused");
r = await as("authenticated", OTHER, "select count(*)::int c from audit_log");
ok(r.rows && r.rows[0].c === 0, "non-admin: audit log empty to them");
r = await as("authenticated", OTHER, `insert into audit_log (admin_id, action) values ('${OTHER}', 'X')`);
ok(Boolean(r.error), "non-admin: can't write the audit log");
r = await as("authenticated", OTHER, "select count(*)::int c from contact_details");
ok(r.rows && r.rows[0].c === 1, "non-admin: sees only opted-in contacts");
r = await as("authenticated", OTHER, "select public.admin_check_lockout('" + "a".repeat(64) + "')");
ok(Boolean(r.error), "non-admin: lockout RPC refused");
await db.exec(`insert into panels (name, is_active) values ('Old panel', false)`);
await db.exec(`insert into members (panel_id, name, tier) select id, 'Old Member', 'General' from panels where name = 'Old panel'`);
r = await as("authenticated", OTHER, "select count(*)::int c from members where name = 'Old Member'");
ok(r.rows && r.rows[0].c === 0, "non-admin: past panels hidden");

// Admin
r = await as("authenticated", ADMIN, "select public.is_admin() a");
ok(r.rows && r.rows[0].a === true, "admin: is_admin() is true");
r = await as("authenticated", ADMIN, "select count(*)::int c from contact_details");
ok(r.rows && r.rows[0].c > 1, "admin: sees all contact rows");
r = await as("authenticated", ADMIN, "update teams set description = description");
ok(!r.error && r.affected > 0, "admin: can update teams");
const heroSave = "insert into site_content (page_key, content, images) values ('home_hero_image', 'right', array['x.webp']) on conflict (page_key) do update set content = excluded.content, images = excluded.images";
r = await as("authenticated", ADMIN, heroSave);
ok(!r.error, "admin: can save the homepage hero photo" + (r.error ? ` (${r.error})` : ""));
ok(Boolean((await as("authenticated", OTHER, heroSave)).error), "non-admin: can't save the homepage hero photo");
r = await as("authenticated", ADMIN, "insert into storage.objects (bucket_id, name) values ('media', 'x.png')");
ok(Boolean(r.error), "admin: the unused storage bucket takes no files");
r = await as("authenticated", ADMIN, `insert into audit_log (admin_id, action) values ('${ADMIN}', 'X')`);
ok(Boolean(r.error), "admin: can't write the audit log directly");
r = await as("authenticated", ADMIN, "select public.log_admin_action('UPDATE_TEAM', 'teams', 'x', '{}')");
ok(!r.error && (await one("select admin_id from audit_log where action = 'UPDATE_TEAM' and target_id = 'x'"))?.admin_id === ADMIN, "admin: audit entries are stamped with their own name" + (r.error ? ` (${r.error})` : ""));
for (const a of ["LOGIN", "ADMIN_ADDED", "LAUNCH_GO", "X"]) ok(Boolean((await as("authenticated", ADMIN, `select public.log_admin_action('${a}')`)).error), `admin: can't fake ${a}`);
ok(Boolean((await as("authenticated", OTHER, "select public.log_admin_action('UPDATE_TEAM')")).error), "non-admin: can't log actions");
ok(Boolean((await as("anon", null, "select public.log_admin_action('UPDATE_TEAM')")).error), "anon: can't log actions");
r = await as("authenticated", ADMIN, `insert into audit_log (admin_id, action) values ('${OTHER}', 'X')`);
ok(Boolean(r.error), "admin: can't write audit entries as someone else");
r = await as("authenticated", ADMIN, "select count(*)::int c from members where name = 'Old Member'");
ok(r.rows && r.rows[0].c === 1, "admin: sees past panels");
r = await as("authenticated", ADMIN, `insert into contact_details (person_type, person_id, email, show_publicly) values ('player', (select id from players limit 1), 'p@x.y', false) on conflict (person_type, person_id) do update set email = excluded.email`);
ok(!r.error, "admin: can save contact details");
r = await as("authenticated", ADMIN, "select public.reorder_sponsors('x', array[]::uuid[])");
ok(!r.error, "admin: reorder RPC allowed" + (r.error ? ` (${r.error})` : ""));
const pid = (await one("select id from players limit 1")).id;
r = await as("authenticated", ADMIN, `delete from players where id = '${pid}'`);
ok(!r.error && Number((await one(`select count(*) c from contact_details where person_id = '${pid}'`)).c) === 0, "deleting a player removes their contact row");

// Lockout (as the server's service role)
const K1 = "a".repeat(64), K2 = "b".repeat(64);
for (let i = 0; i < 4; i++) await as("service_role", null, `select public.admin_record_login_result('${K1}', false, 'x')`);
r = await as("service_role", null, `select public.admin_check_lockout('${K1}') l`);
ok(r.rows && r.rows[0].l === null, "4 failures: not locked");
await as("service_role", null, `select public.admin_record_login_result('${K1}', false, 'x')`);
r = await as("service_role", null, `select public.admin_check_lockout('${K1}') l`);
ok(r.rows && r.rows[0].l instanceof Date && r.rows[0].l > new Date(Date.now() + 14 * 60e3), "5th failure: locked ~15 minutes");
r = await as("service_role", null, `select public.admin_check_lockout('${K2}') l`);
ok(r.rows && r.rows[0].l === null, "another IP/email key is not locked");
r = await as("service_role", null, `select public.admin_record_login_result('${K2}', true, 'x', '${ADMIN}')`);
ok(!r.error, "service role records a success" + (r.error ? ` (${r.error})` : ""));
r = await as("service_role", null, `select public.admin_record_login_result('nothex', false, 'x')`);
ok(Boolean(r.error), "malformed key refused");
await db.exec(`update admin_security set locked_until = now() - interval '1 second', updated_at = now() - interval '16 minutes' where key = '${K1}'`);
await as("service_role", null, `select public.admin_record_login_result('${K1}', false, 'x')`);
ok(Number((await one(`select failed_attempts from admin_security where key = '${K1}'`)).failed_attempts) === 1, "after the lock expires, counting starts again");

// Permissions (0038) ------------------------------------------------------------------------
const U = (n) => `${n}${n}${n}${n}${n}${n}${n}${n}-${n}${n}${n}${n}-${n}${n}${n}${n}-${n}${n}${n}${n}-${n}${n}${n}${n}${n}${n}${n}${n}${n}${n}${n}${n}`;
const EVENTS = U(3), WRITER = U(4), SQUAD = U(5), GONE = U(6), VIEWER = U(7), EXPIRED = U(8), APPLICANT = U(9), ORGANISER = U("a"), INVITEE = U("b");
const [T1, T2] = (await db.query("select id from teams order by name limit 2")).rows.map((t) => t.id);
const ALL = ["events", "registration", "teams", "members", "alumni", "achievements", "gazette", "partners", "site", "media", "inbox", "audit_log"];
const perms = (o) => `'${JSON.stringify(o)}'::jsonb`;
await db.exec(`
  insert into auth.users values ('${EVENTS}', 'events@x.y', now()), ('${WRITER}', 'w@x.y', now()), ('${SQUAD}', 's@x.y', now()), ('${GONE}', 'g@x.y', now()),
    ('${VIEWER}', 'v@x.y', now()), ('${EXPIRED}', 'old@x.y', now()), ('${APPLICANT}', 'applicant@northsouth.edu', now()), ('${ORGANISER}', 'o@x.y', now());
  insert into admins (user_id, role, permissions) values
    ('${EVENTS}', 'admin', ${perms({ events: ["view", "edit", "publish", "delete"], registration: ["view", "edit"], media: ["view", "edit", "delete"], achievements: ["view", "edit"] })}),
    ('${WRITER}', 'admin', ${perms({ gazette: ["view", "edit"], media: ["view", "edit"] })}),
    ('${VIEWER}', 'admin', ${perms(Object.fromEntries(ALL.map((s) => [s, ["view"]])))}),
    ('${GONE}', 'super_admin', '{}');
  insert into admins (user_id, role, permissions, squad_ids) values ('${SQUAD}', 'admin', ${perms({ teams: ["view", "edit"], media: ["view", "edit"] })}, array['${T1}']::uuid[]);
  insert into admins (user_id, role, permissions, expires_at) values ('${EXPIRED}', 'admin', ${perms({ events: ["view", "edit", "delete"] })}, now() - interval '1 day');
  update admins set deactivated_at = now() where user_id = '${GONE}';
  insert into event_series (id, name, abbreviation, slug) values ('${U("c")}', 'Series One', 'S1', 's1'), ('${U("d")}', 'Series Two', 'S2', 's2');
  insert into events (name, series_id, status, description, date, venue) values ('S1 season', '${U("c")}', 'Upcoming', 'x', '2027-01-01', 'x'), ('S2 season', '${U("d")}', 'Upcoming', 'x', '2027-01-01', 'x');
  insert into admins (user_id, role, permissions, series_ids) values ('${ORGANISER}', 'admin', ${perms({ events: ["view", "edit"] })}, array['${U("c")}']::uuid[]);
  insert into blog_posts (title, excerpt, content, category, author, date, status) values ('Draft story', 'x', 'x', 'News', 'x', '2026-01-01', 'draft');
  insert into achievements (team_id, title, description, date) values ('${T1}', 'Cup', 'x', '2026-01-01');
`);
const upd = async (who, sql) => (await as("authenticated", who, sql)).affected ?? 0;
const err = async (who, sql) => Boolean((await as("authenticated", who, sql)).error);
const cnt = async (who, sql) => (await as("authenticated", who, sql)).rows?.[0]?.c;

// Events Manager
ok((await upd(EVENTS, "update events set name = name")) > 0, "events manager: can edit events");
ok(!(await err(EVENTS, "insert into events (name, status, description, date, venue) values ('New', 'Upcoming', 'x', '2027-01-01', 'x')")), "events manager: can add events");
ok((await upd(EVENTS, "update registration_settings set is_open = is_open")) > 0, "events manager: can edit registration");
ok((await upd(EVENTS, "update achievements set title = title")) > 0, "events manager: can edit achievements");
ok((await upd(EVENTS, "delete from achievements")) === 0, "events manager: can't delete achievements");
ok((await upd(EVENTS, "update members set name = name")) === 0, "events manager: refused on members");
ok((await upd(EVENTS, "update blog_posts set title = title")) === 0, "events manager: refused on the Gazette");
ok((await cnt(EVENTS, "select count(*)::int c from contact_details")) === 1, "events manager: sees only public contacts");
ok((await upd(EVENTS, "update contact_details set email = email")) === 0, "events manager: can't change contacts");
ok((await cnt(EVENTS, "select count(*)::int c from audit_log")) === 0, "events manager: no audit log");
ok((await cnt(EVENTS, "select count(*)::int c from revisions where table_name = 'contact_details'")) === 0, "events manager: contact history hidden");
ok(await err(EVENTS, "insert into storage.objects (bucket_id, name) values ('media', 'e.png')"), "events manager: the unused storage bucket takes no files");
ok((await cnt(WRITER, "select count(*)::int c from members where name = 'Old Member'")) === 0, "writer: past panels' members hidden");
ok((await cnt(VIEWER, "select count(*)::int c from members where name = 'Old Member'")) === 1, "members viewer: sees past panels");
ok((await cnt(SQUAD, "select count(*)::int c from members where name = 'Old Member'")) === 1, "squad manager: sees past panels (officials)");
ok((await err(EVENTS, "select private.has_role(array['x'])")), "old role helper is gone");

// Squad Manager (Football Men = T1)
ok((await upd(SQUAD, `update players set name = name where team_id = '${T1}'`)) > 0, "squad manager: edits own squad's players");
ok((await upd(SQUAD, `update players set name = name where team_id = '${T2}'`)) === 0, "squad manager: can't edit another squad's players");
ok(await err(SQUAD, `insert into players (team_id, name, position) values ('${T2}', 'X', 'X')`), "squad manager: can't add to another squad");
ok(await err(SQUAD, `update players set team_id = '${T2}' where team_id = '${T1}'`), "squad manager: can't move a player out of scope");
ok((await upd(SQUAD, `delete from players where team_id = '${T1}'`)) === 0, "squad manager: can't delete (no delete action)");
ok(await err(SQUAD, "insert into teams (name, description) values ('x', 'x')"), "squad manager: can't create squads");
ok((await upd(SQUAD, `update teams set name = name where id = '${T2}'`)) === 0, "squad manager: can't edit another squad");
ok((await upd(SQUAD, "update events set name = name")) === 0, "squad manager: refused on events");

// Event organiser scoped to Series One
ok((await upd(ORGANISER, "update events set name = name where name = 'S1 season'")) === 1, "organiser: edits own series' seasons");
ok((await upd(ORGANISER, "update events set name = name where name = 'S2 season'")) === 0, "organiser: can't edit another series");
ok(await err(ORGANISER, "insert into event_series (name) values ('New series')"), "organiser: can't create a series");
ok(await err(ORGANISER, "insert into events (name, status, description, date, venue) values ('Loose', 'Upcoming', 'x', '2027-01-01', 'x')"), "organiser: can't add a season outside their series");

// Gazette writer and publishing
ok(!(await err(WRITER, "insert into blog_posts (title, excerpt, content, category, author, date, status) values ('W', 'x', 'x', 'News', 'x', '2026-01-02', 'draft')")), "writer: saves drafts");
ok(await err(WRITER, "insert into blog_posts (title, excerpt, content, category, author, date, status) values ('W2', 'x', 'x', 'News', 'x', '2026-01-02', 'published')"), "writer: can't publish a new story");
ok(await err(WRITER, "update blog_posts set status = 'published' where title = 'W'"), "writer: can't publish a draft");
ok(await err(WRITER, "update blog_posts set title = title where status = 'published'"), "writer: can't change a live story");
ok((await upd(WRITER, "update blog_posts set excerpt = 'y' where title = 'W'")) === 1, "writer: edits own draft");
ok((await upd(ADMIN, "update blog_posts set status = 'published' where title = 'W'")) === 1, "super admin: publishes");
r = await as("anon", null, "select count(*)::int c from blog_posts where status = 'draft'");
ok(r.rows?.[0]?.c === 0, "anon: drafts are hidden");
ok((await cnt(WRITER, "select count(*)::int c from blog_posts where status = 'draft'")) === 1, "writer: sees drafts");
ok((await cnt(OTHER, "select count(*)::int c from blog_posts where status = 'draft'")) === 0, "non-admin: drafts hidden");
r = await as("anon", null, "select count(*)::int c from blog_posts");
ok(r.rows?.[0]?.c > 0, "anon: published stories still readable");

// Making a panel live is Members / publish
const panelId = (await one("select id from panels where name = 'Old panel'")).id;
ok(await err(EVENTS, `update panels set is_active = true where id = '${panelId}'`) || (await upd(EVENTS, `update panels set is_active = true where id = '${panelId}'`)) === 0, "events manager: can't make a panel live");

// Viewer, expired, deactivated
for (const t of ["events", "members", "teams", "achievements", "sponsors", "site_content", "alumni", "blog_posts"]) {
  ok((await upd(VIEWER, `update ${t} set ${t === "site_content" ? "page_key = page_key" : "id = id"}`)) === 0, `viewer: can't change ${t}`);
}
ok((await cnt(VIEWER, "select count(*)::int c from audit_log")) > 0, "viewer: reads the audit log");
ok((await cnt(VIEWER, "select count(*)::int c from contact_details")) === 1, "viewer: no private contacts");
ok((await upd(EXPIRED, "update events set name = name")) === 0, "expired admin: can't edit");
ok((await cnt(EXPIRED, "select public.is_admin()::int c")) === 0, "expired admin: is_admin() is false");
ok((await upd(GONE, "update events set name = name")) === 0, "deactivated admin: can't edit anything");

// Requests
const REQ = U("e");
await db.exec(`insert into admin_requests (id, user_id, email, full_name, sections_requested, reason) values ('${REQ}', '${APPLICANT}', 'applicant@northsouth.edu', 'Applicant One', array['events'], 'I run fixtures')`);
r = await as("service_role", null, `insert into admin_requests (user_id, email, full_name) values ('${OTHER}', 'someone@gmail.com', 'Gmail Person')`);
ok(Boolean(r.error), "a non-NSU email can't request access");
r = await as("service_role", null, `insert into admin_requests (user_id, email, full_name) values ('${APPLICANT}', 'Applicant@northsouth.edu', 'Twice')`);
ok(Boolean(r.error), "one pending request per email");
ok((await cnt(APPLICANT, "select count(*)::int c from admin_requests")) === 1, "applicant: sees own request");
ok((await cnt(OTHER, "select count(*)::int c from admin_requests")) === 0, "others: can't see requests");
ok((await cnt(EVENTS, "select count(*)::int c from admin_requests")) === 0, "admins who aren't Super Admin: can't see requests");
ok((await cnt(APPLICANT, "select count(*)::int c from admins")) === 0, "applicant: admin list empty");
ok((await cnt(APPLICANT, "select count(*)::int c from audit_log")) === 0, "applicant: audit log empty");
ok((await cnt(APPLICANT, "select count(*)::int c from contact_details")) === 1, "applicant: only public contacts");
ok((await cnt(APPLICANT, "select count(*)::int c from admin_invites")) === 0, "applicant: no invites");
ok(await err(APPLICANT, `update admin_requests set sections_requested = array['events','contacts']`), "applicant: can't change their request");
ok((await upd(APPLICANT, `update admin_requests set status = 'approved'`)) === 0, "applicant: can't approve themselves");
ok(await err(APPLICANT, `insert into admins (user_id, role) values ('${APPLICANT}', 'super_admin')`), "applicant: can't add themselves");
ok(await err(APPLICANT, `select public.approve_admin_request('${REQ}', 'super_admin', '{}', '{}', '{}', null, null)`), "applicant: approve RPC refused");
for (const t of ["events", "members", "teams", "blog_posts"]) ok((await upd(APPLICANT, `update ${t} set id = id`)) === 0, `applicant: can't change ${t}`);
ok((await upd(APPLICANT, `update admin_requests set status = 'withdrawn'`)) === 1, "applicant: withdraws own request");
ok(await err(APPLICANT, `update admin_requests set status = 'pending'`) || (await upd(APPLICANT, `update admin_requests set status = 'pending'`)) === 0, "applicant: can't reopen it");
await db.exec(`select set_config('request.jwt.claims', '{"email":"applicant@northsouth.edu"}', false)`);
const asApplicant = async (sql) => {
  await db.exec(`select set_config('request.jwt.claim.sub', '${APPLICANT}', false); set role authenticated;`);
  try { return await db.query(sql); } catch (e) { return { error: e.message }; } finally { await db.exec("reset role;"); }
};
r = await asApplicant(`insert into admin_requests (id, user_id, email, full_name, sections_requested) values ('${U("f")}', '${APPLICANT}', 'applicant@northsouth.edu', 'Applicant One', array['gazette'])`);
ok(!r.error, "applicant: asks again with own email" + (r.error ? ` (${r.error})` : ""));
r = await asApplicant(`insert into admin_requests (user_id, email, full_name) values ('${APPLICANT}', 'other@northsouth.edu', 'Spoof')`);
ok(Boolean(r.error), "applicant: can't ask in someone else's name");
await db.exec(`select set_config('request.jwt.claims', '', false)`);

// Approving
r = await as("authenticated", ADMIN, `select public.approve_admin_request('${U("f")}', 'admin', ${perms({ gazette: ["view", "edit"] })}, '{}', '{}', null, 'Welcome')`);
ok(!r.error, "super admin: approves" + (r.error ? ` (${r.error})` : ""));
ok((await cnt(APPLICANT, "select public.is_admin()::int c")) === 1, "approved applicant: now an admin");
ok((await one(`select status, decided_by from admin_requests where id = '${U("f")}'`)).decided_by === ADMIN, "decision stamped with who decided");
r = await as("authenticated", ADMIN, `select public.approve_admin_request('${U("f")}', 'admin', '{}', '{}', '{}', null, null)`);
ok(Boolean(r.error), "a decided request can't be decided again");
ok(await err(ADMIN, `update admins set permissions = '{"nope":["view"]}' where user_id = '${APPLICANT}'`), "unknown sections refused");
await as("authenticated", ADMIN, `update admins set permissions = ${perms({ gazette: ["view", "edit", "publish"] })} where user_id = '${APPLICANT}'`);
const logged = (await db.query(`select action from audit_log where target_id in ('${U("f")}', '${REQ}', '${APPLICANT}') order by created_at`)).rows.map((x) => x.action);
for (const a of ["ADMIN_REQUEST_RECEIVED", "ADMIN_REQUEST_WITHDRAWN", "ADMIN_REQUEST_APPROVED", "ADMIN_ADDED", "ADMIN_ACCESS_CHANGED"]) ok(logged.includes(a), `audit log has ${a}`);

// The last Super Admin
ok(await err(ADMIN, `update admins set role = 'admin' where user_id = '${ADMIN}'`), "last super admin: can't be downgraded");
ok(await err(ADMIN, `update admins set deactivated_at = now() where user_id = '${ADMIN}'`), "last super admin: can't be deactivated");
ok(await err(ADMIN, `update admins set expires_at = now() + interval '1 year' where user_id = '${ADMIN}'`), "last super admin: can't be given an expiry");
ok(await err(ADMIN, `delete from admins where user_id = '${ADMIN}'`), "last super admin: can't be removed");
ok((await upd(ADMIN, `update admins set role = 'super_admin' where user_id = '${EVENTS}'`)) === 1, "super admin: makes another Super Admin");
ok((await upd(EVENTS, `update admins set role = 'admin' where user_id = '${ADMIN}'`)) === 1, "with two, one can be downgraded");
ok(await err(EVENTS, `update admins set role = 'admin' where user_id = '${EVENTS}'`), "...but then the other is the last again");
await db.exec(`update admins set role = 'super_admin' where user_id = '${ADMIN}'; update admins set role = 'admin' where user_id = '${EVENTS}'`);
ok((await db.query(`select 1 from audit_log where action = 'ADMIN_MADE_SUPER'`)).rows.length > 0, "audit log has ADMIN_MADE_SUPER");

// Invites
ok(await err(EVENTS, `insert into admin_invites (email) values ('x@y.z')`), "non-super: can't invite");
r = await as("authenticated", ADMIN, `insert into admin_invites (email, permissions, squad_ids) values ('Invitee@Example.com', ${perms({ teams: ["view", "edit"] })}, array['${T1}']::uuid[])`);
ok(!r.error, "super admin: invites" + (r.error ? ` (${r.error})` : ""));
await db.exec(`insert into admin_invites (email, permissions, expires_at) values ('late@example.com', ${perms({ events: ["view"] })}, now() - interval '1 hour')`);
await db.exec(`insert into auth.users (id, email) values ('${INVITEE}', 'invitee@example.com'), ('${U("0")}', 'late@example.com')`);
ok(Number((await one(`select count(*) c from admins where user_id = '${INVITEE}'`)).c) === 0, "invited account isn't an admin before accepting");
await db.exec(`update auth.users set email_confirmed_at = now() where id in ('${INVITEE}', '${U("0")}')`);
r = await one(`select permissions, squad_ids, role from admins where user_id = '${INVITEE}'`);
ok(r && r.permissions.teams?.includes("edit") && r.squad_ids[0] === T1 && r.role === "admin", "accepting the invite applies the access chosen upfront");
ok(Number((await one(`select count(*) c from admins where user_id = '${U("0")}'`)).c) === 0, "an expired invite gives no access");
ok((await one(`select accepted_user_id from admin_invites where lower(email) = 'invitee@example.com'`)).accepted_user_id === INVITEE, "invite marked accepted");
for (const a of ["ADMIN_INVITED", "ADMIN_INVITE_ACCEPTED"]) ok((await db.query(`select 1 from audit_log where action = '${a}'`)).rows.length > 0, `audit log has ${a}`);
r = await as("anon", null, "select private.has_permission('events', 'edit')");
ok(Boolean(r.error), "anon: the permission functions are out of reach");
r = await as("anon", null, "select * from admin_requests");
ok(Boolean(r.error), "anon: requests refused");
r = await as("authenticated", ADMIN, "select count(*)::int c from admin_request_attempts");
ok(Boolean(r.error) || r.rows[0].c === 0, "nobody signed in reads the rate-limit table");

// Launch Night (0041) -------------------------------------------------------------------------
{
  const sa = (sql, sub = ADMIN, aal = "aal2") => as("authenticated", sub, sql, { email: "admin@example.com", aal });
  const set = (sql) => db.exec(`update site_launch set ${sql} where id = 1`);
  const row = () => one("select *, private.launch_mode(site_launch, clock_timestamp()) as now_mode from site_launch where id = 1");
  const events = async (a) => Number((await one(`select count(*) n from site_launch_events where action = '${a}'`)).n);

  ok((await row()).now_mode === "live", "launch: the site starts live (running the migration hides nothing)");
  r = await as("anon", null, "select public.launch_state() as s");
  ok(r.rows?.[0]?.s?.mode === "live" && r.rows[0].s.server_now && !("updated_by" in r.rows[0].s), "launch: visitors read the state and the clock, not who changed it");
  ok(Boolean((await as("anon", null, "select updated_by from site_launch")).error), "launch: visitors can't read updated_by");
  ok(!(await as("anon", null, "select mode, launch_at from site_launch")).error, "launch: visitors can read the row (realtime needs it)");
  for (const who of [["anon", null], ["authenticated", OTHER], ["authenticated", ADMIN]]) {
    const w = await as(who[0], who[1], "update site_launch set mode = 'hold' where id = 1");
    ok(Boolean(w.error), `launch: no direct write for ${who[0]}${who[1] === ADMIN ? " (Super Admin)" : ""}`);
  }
  for (const f of ["launch_go()", "launch_abort()", "launch_reset(null)", "launch_rehearse()", "launch_screens()"]) {
    ok(Boolean((await as("anon", null, `select public.${f}`)).error), `launch: anon can't call ${f}`);
    ok(Boolean((await sa(`select public.${f}`, EVENTS)).error), `launch: an ordinary admin can't call ${f}`);
  }
  ok(Boolean((await sa("select public.launch_go()", ADMIN, "aal1")).error), "launch: a Super Admin without the authenticator step can't go live");
  ok(Boolean((await as("anon", null, `select public.launch_ping('${OTHER}', 'public', true)`)).error), "launch: browsers can't check in directly");

  await as("service_role", null, `select public.launch_ping('${OTHER}', 'public', true)`);
  await as("service_role", null, `select public.launch_ping('${ADMIN}', 'stage', true)`);
  r = await sa("select public.launch_screens() as s");
  ok(r.rows?.[0]?.s?.public === 1 && r.rows[0].s.stage_linked === 1, "launch: open screens are counted");

  r = await sa("select public.launch_reset(now() + interval '5 minutes') as s");
  ok(!r.error && (await row()).now_mode === "hold", "launch: reset puts the countdown up");
  await set("target_at = now() - interval '1 second'");
  ok((await row()).now_mode === "standby", "launch: at zero it stands by, never blank, never live by itself");
  r = await sa("select public.launch_go() as s");
  const first = r.rows?.[0]?.s;
  ok(first?.mode === "launching" && Math.abs(Date.parse(first.launch_at) - Date.parse(first.launch_started_at) - 10000) < 5, "launch: GO sets launch_at 10 seconds on, by the database clock");
  ok(Number((await one("select screens from site_launch_events where action = 'go' order by id desc limit 1")).screens) === 2, "launch: the history keeps how many screens were open");
  r = await sa("select public.launch_go() as s");
  ok(r.rows?.[0]?.s?.launch_at === first.launch_at && (await events("go")) === 1 && Number((await row()).launch_count) === 1, "launch: pressing GO twice changes nothing");
  ok(Boolean((await sa("select public.launch_reset(null)")).error), "launch: no reset while launching");
  r = await sa("select public.launch_abort() as s");
  ok(!r.error && (await row()).now_mode === "standby", "launch: abort returns to standby when the target has passed");
  ok(Boolean((await sa("select public.launch_abort()")).error), "launch: nothing to abort twice");
  await sa("select public.launch_go()");
  await set("launch_at = now() - interval '1 second'");
  ok((await row()).now_mode === "live", "launch: past launch_at the site is live with nobody flipping a switch");
  await sa("select public.launch_reset(now() + interval '1 hour')");
  await sa("select public.launch_go()");
  ok((await row()).now_mode === "launching" && Number((await row()).launch_count) === 3, "launch: reset and go again, as often as needed");
  await sa("select public.launch_abort()");

  const settings = (target, auto) => sa(`select public.launch_update_settings(${target}, 8, 'Going live', 'At the AGM', 'Saturday', ${auto}, true)`);
  ok(Boolean((await settings("now() + interval '10 seconds'", true)).error), "launch: auto-launch refuses a target that's already here");
  ok(!(await settings("now() + interval '2 hours'", true)).error, "launch: settings save");
  await set("target_at = now() + interval '5 seconds'");
  ok((await row()).now_mode === "launching", "launch: auto-launch starts by itself before the target");
  await sa("select public.launch_abort()");
  ok((await row()).now_mode === "hold" && (await row()).auto_launch === false, "launch: aborting an auto-launch switches auto-launch off");
  await set("auto_launch = true, target_at = now() - interval '1 day', mode = 'live'");
  await sa("select public.launch_reset(null)");
  ok((await row()).now_mode === "standby", "launch: reset to a past target can't launch by itself");
  // A site that launched by itself is stored as a countdown: saving settings must not hide it again.
  await set("auto_launch = true, target_at = now() - interval '1 minute', mode = 'hold', launch_at = null");
  await settings("now() + interval '2 days'", false);
  ok((await row()).now_mode === "live" && (await row()).launch_at !== null, "launch: changing settings never takes a live site away");
  await sa("select public.launch_reset(now() - interval '1 minute')");
  await sa("select public.launch_rehearse()");
  ok((await row()).now_mode === "standby" && (await row()).rehearsal_at !== null, "launch: a rehearsal never changes the state");
  ok(Number((await one("select count(*) n from audit_log where action like 'LAUNCH_%'")).n) === Number((await one("select count(*) n from site_launch_events")).n), "launch: every change is in the audit log");
  ok((await as("authenticated", EVENTS, "select * from site_launch_events")).rows?.length === 0, "launch: the history is for the Super Admin");
}

// The authenticator step (0043): the password alone (aal1) gives no admin rights ---------------
{
  const password = (sub, sql, claims = { aal: "aal1" }) => as("authenticated", sub, sql, claims);
  const n = async (res) => (await res).rows?.[0]?.c;
  ok((await n(password(ADMIN, "select public.is_admin()::int c"))) === 1, "password only: signing in can still tell an admin");
  ok((await n(password(ADMIN, "select count(*)::int c from admins"))) === 1, "password only: a Super Admin sees their own row, not the team");
  ok((await n(as("authenticated", ADMIN, "select count(*)::int c from admins"))) > 1, "...and the whole team after the code");
  for (const t of ["admin_requests", "admin_invites", "audit_log", "revisions"]) {
    ok((await n(password(ADMIN, `select count(*)::int c from ${t}`))) === 0, `password only: no ${t}`);
    ok((await n(as("authenticated", ADMIN, `select count(*)::int c from ${t}`))) > 0, `...readable after the code: ${t}`);
  }
  ok((await n(password(ADMIN, "select count(*)::int c from contact_details"))) === 1, "password only: just the opted-in contact");
  for (const t of ["events", "members", "teams", "players", "blog_posts", "site_content", "achievements", "registration_settings"]) {
    const set = t === "site_content" ? "page_key = page_key" : "id = id";
    ok((await password(ADMIN, `update ${t} set ${set}`)).affected === 0, `password only: can't change ${t}`);
    ok((await as("authenticated", ADMIN, `update ${t} set ${set}`)).affected > 0, `...can after the code: ${t}`);
  }
  ok((await password(EVENTS, "update events set name = name")).affected === 0 && (await as("authenticated", EVENTS, "update events set name = name")).affected > 0, "events manager: the same, for their own section");
  ok(Boolean((await password(ADMIN, `insert into admins (user_id, role) values ('${OTHER}', 'super_admin')`)).error), "password only: can't add an admin");
  ok((await password(ADMIN, `update admins set role = 'super_admin' where user_id = '${EVENTS}'`)).affected === 0, "password only: can't promote an admin");
  const ask = U("1");
  await db.exec(`insert into admin_requests (id, user_id, email, full_name) values ('${ask}', '${OTHER}', 'other@northsouth.edu', 'Other Person')`);
  const approve = `select public.approve_admin_request('${ask}', 'admin', ${perms({ events: ["view"] })}, '{}', '{}', null, null)`;
  await password(ADMIN, approve);
  ok((await one(`select status from admin_requests where id = '${ask}'`)).status === "pending", "password only: can't approve a request");
  await db.exec(`delete from admin_requests where id = '${ask}'`);
  ok((await password(ADMIN, "update events set name = name", {})).affected === 0, "a session that doesn't say how it signed in: no admin rights");
  const cup = (await one("select id from achievements limit 1")).id;
  ok(Boolean((await as("authenticated", ADMIN, `select public.send_congrats('${cup}')`)).error), "congrats: signed-in accounts can't call the counter");
  r = await as("service_role", null, `select public.send_congrats('${cup}') c`);
  ok(r.rows?.[0]?.c >= 1, "congrats: the site's server can" + (r.error ? ` (${r.error})` : ""));
}

// Change history (0036) -------------------------------------------------------------------
await as("authenticated", ADMIN, `update teams set description = 'History test' where id = '${T2}'`);
r = await one(`select action, admin_id, before->>'description' b, after->>'description' a from revisions where table_name = 'teams' and row_key = '${T2}' order by id desc limit 1`);
ok(r && r.action === "UPDATE" && r.admin_id === ADMIN && r.a === "History test" && r.b !== "History test", "an edit is recorded with who, before and after");
const victim = (await one(`select * from players where team_id = '${T2}' limit 1`));
await as("authenticated", ADMIN, `delete from players where id = '${victim.id}'`);
r = await one(`select before from revisions where table_name = 'players' and row_key = '${victim.id}' and action = 'DELETE'`);
ok(r && r.before.name === victim.name, "a delete keeps the whole row (the Bench)");
r = await as("authenticated", ADMIN, `insert into players select * from jsonb_populate_record(null::players, '${JSON.stringify(r.before).replace(/'/g, "''")}'::jsonb)`);
ok(!r.error && Number((await one(`select count(*) c from players where id = '${victim.id}'`)).c) === 1, "restoring from the Bench puts the row back" + (r.error ? ` (${r.error})` : ""));
await as("authenticated", ADMIN, "update blog_posts set excerpt = 'z' where title = 'W'");
ok((await cnt(WRITER, "select count(*)::int c from revisions where table_name = 'blog_posts'")) > 0, "writer: reads the Gazette's history");
ok((await cnt(WRITER, "select count(*)::int c from revisions where table_name <> 'blog_posts'")) === 0, "writer: no other history");
ok((await cnt(ADMIN, "select count(distinct table_name)::int c from revisions")) === Number((await one("select count(distinct table_name) n from revisions")).n), "super admin: reads all history");
// Every table with a history trigger belongs to a section (or its admins couldn't see the Bench).
await as("authenticated", ADMIN, "select 1");
const historyTables = (await db.query("select distinct event_object_table t from information_schema.triggers where trigger_name like '%_revisions'")).rows.map((x) => x.t);
const readable = (await as("authenticated", ADMIN, "select private.readable_history() t")).rows[0].t;
ok(historyTables.length > 0 && historyTables.every((t) => readable.includes(t)), "every table with history is in readable_history()");
r = await as("authenticated", OTHER, "select count(*)::int c from revisions");
ok(r.rows && r.rows[0].c === 0, "non-admin: history is empty to them");
r = await as("anon", null, "select count(*) from revisions");
ok(Boolean(r.error), "anon: history refused");
r = await as("authenticated", ADMIN, "insert into revisions (table_name, row_key, action) values ('x', 'y', 'INSERT')");
ok(Boolean(r.error), "nobody writes history by hand");

// Retention and limits (0042) -------------------------------------------------------------
ok((await one("select to_regclass('public.event_notify_signups') t")).t === null, "the open sign-up table is gone");
await db.exec(`insert into revisions (table_name, row_key, action, created_at) values ('teams', 'old', 'UPDATE', now() - interval '91 days'), ('teams', 'recent', 'UPDATE', now() - interval '89 days');
  insert into admin_request_attempts (ip_hash, created_at) values (repeat('a', 64), now() - interval '8 days'), (repeat('b', 64), now());`);
const auditBefore = Number((await one("select count(*) n from audit_log")).n);
await db.exec("select private.purge_old_data()");
ok((await one("select string_agg(row_key, ',') k from revisions where row_key in ('old', 'recent')")).k === "recent", "history older than 90 days is deleted, newer is kept");
ok((await one("select string_agg(left(ip_hash, 1), ',') k from admin_request_attempts where ip_hash in (repeat('a', 64), repeat('b', 64))")).k === "b", "request attempts older than 7 days are deleted");
ok(Number((await one("select count(*) n from audit_log")).n) === auditBefore, "the audit log is kept");
ok(await err(ADMIN, "select private.purge_old_data()"), "admins can't run the clean-up by hand");
const hit = async (k) => (await as("service_role", null, `select public.take_rate_limit('${k}', 3, 60) a`)).rows[0].a;
const KEY = "c".repeat(64);
ok([await hit(KEY), await hit(KEY), await hit(KEY), await hit(KEY)].join() === "true,true,true,false", "rate limit: the 4th of 3 is refused");
ok(await hit("d".repeat(64)), "rate limit: another visitor isn't affected");
await db.exec("update rate_limits set window_start = now() - interval '2 minutes'");
ok(await hit(KEY), "rate limit: starts again after the window");
ok(Boolean((await as("anon", null, `select public.take_rate_limit('${KEY}', 3, 60)`)).error), "anon: can't call the rate limit");

// Photo measurements (0044) --------------------------------------------------------------
const frameRow = (id) => `insert into photo_frames (path, ratio, frame) values ('members/${id.repeat(8)}-0000-4000-8000-000000000000.webp', 0.75, '{"x":0.1}')`;
ok(!(await as("authenticated", ADMIN, frameRow("a"))).error, "photo frames: an admin who may upload photos adds one");
ok((await as("anon", null, "select path from photo_frames")).rows?.length === 1, "photo frames: visitors can read them");
ok(Boolean((await as("anon", null, frameRow("b"))).error), "photo frames: visitors can't add one");
ok(Boolean((await as("authenticated", OTHER, frameRow("b"))).error), "photo frames: a signed-in non-admin can't add one");
ok(Boolean((await as("authenticated", ADMIN, frameRow("b"), { aal: "aal1" })).error), "photo frames: not before the authenticator step");
for (const sql of ["update photo_frames set ratio = 2", "delete from photo_frames"]) ok(Boolean((await as("authenticated", ADMIN, sql)).error), `photo frames: nobody can ${sql.split(" ")[0]} one through the API`);
ok(Boolean((await as("authenticated", ADMIN, "insert into photo_frames (path, ratio) values ('https://elsewhere.example/x.webp', 1)")).error), "photo frames: only the site's own photos");

// No rule lets every signed-in account write (rules that include anon are deliberate public
// inserts, like the "Notify me" sign-ups).
const open = (await db.query(`select tablename, policyname from pg_policies where schemaname = 'public' and cmd <> 'SELECT'
  and roles = array['authenticated']::name[] and coalesce(qual, 'true') = 'true' and coalesce(with_check, 'true') = 'true'`)).rows;
ok(open.length === 0, `no write rule open to every signed-in account${open.length ? ": " + JSON.stringify(open) : ""}`);

console.log(failures ? `\n${failures} FAILED` : "\nall checks passed");
process.exit(failures ? 1 : 0);

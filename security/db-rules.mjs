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
async function as(role, sub, sql) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${sub ?? ""}', false); select set_config('request.jwt.claim.role', '${role}', false); set role ${role};`);
  try {
    const r = await db.query(sql);
    return { rows: r.rows, affected: r.affectedRows ?? 0 };
  } catch (e) {
    return { error: e.message };
  } finally {
    await db.exec("reset role;");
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
]) {
  r = await as("anon", null, sql);
  ok(Boolean(r.error), `anon refused: ${sql.slice(0, 60)}  (${r.error?.slice(0, 50)})`);
}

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
r = await as("authenticated", ADMIN, "insert into storage.objects (bucket_id, name) values ('media', 'x.png')");
ok(!r.error, "admin: can upload to media");
r = await as("authenticated", ADMIN, `insert into audit_log (admin_id, action) values ('${ADMIN}', 'X')`);
ok(!r.error, "admin: writes audit entries in own name");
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

// Roles (0036) ---------------------------------------------------------------------------
const EDITOR = "33333333-3333-3333-3333-333333333333", MEDIA = "44444444-4444-4444-4444-444444444444";
const SQUAD = "55555555-5555-5555-5555-555555555555", GONE = "66666666-6666-6666-6666-666666666666";
const [T1, T2] = (await db.query("select id from teams order by name limit 2")).rows.map((t) => t.id);
await db.exec(`
  insert into auth.users values ('${EDITOR}', 'e@x.y', now()), ('${MEDIA}', 'm@x.y', now()), ('${SQUAD}', 's@x.y', now()), ('${GONE}', 'g@x.y', now());
  insert into admins (user_id, role) values ('${EDITOR}', 'editor'), ('${MEDIA}', 'media'), ('${GONE}', 'super_admin');
  insert into admins (user_id, role, squad_ids) values ('${SQUAD}', 'squad_manager', array['${T1}']::uuid[]);
  update admins set deactivated_at = now() where user_id = '${GONE}';
`);
const upd = async (who, sql) => (await as("authenticated", who, sql)).affected ?? 0;
ok((await upd(EDITOR, "update events set name = name")) > 0, "editor: can edit events");
ok((await upd(MEDIA, "update events set name = name")) === 0, "media: can't edit events");
ok((await upd(MEDIA, "update blog_posts set title = title")) > 0, "media: can edit the Gazette");
ok((await upd(SQUAD, `update players set name = name where team_id = '${T1}'`)) > 0, "squad manager: can edit own squad's players");
ok((await upd(SQUAD, `update players set name = name where team_id = '${T2}'`)) === 0, "squad manager: can't edit another squad's players");
ok((await upd(SQUAD, "update teams set name = name")) === 0, "squad manager: can't edit squads themselves");
ok((await upd(GONE, "update events set name = name")) === 0, "deactivated admin: can't edit anything");
r = await as("authenticated", GONE, "select public.is_admin() a");
ok(r.rows && r.rows[0].a === false, "deactivated admin: is_admin() is false");
r = await as("authenticated", EDITOR, "select count(*)::int c from admins");
ok(r.rows && r.rows[0].c === 1, "editor: sees only their own admin row");
r = await as("authenticated", EDITOR, `insert into admins (user_id, role) values ('${OTHER}', 'super_admin')`);
ok(Boolean(r.error), "editor: can't add admins");
r = await as("authenticated", ADMIN, "select count(*)::int c from admins");
ok(r.rows && r.rows[0].c >= 5, "super admin: sees the whole admin list");
r = await as("anon", null, "select private.has_role(array['super_admin'])");
ok(Boolean(r.error), "anon: the private role functions are out of reach");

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
r = await as("authenticated", OTHER, "select count(*)::int c from revisions");
ok(r.rows && r.rows[0].c === 0, "non-admin: history is empty to them");
r = await as("anon", null, "select count(*) from revisions");
ok(Boolean(r.error), "anon: history refused");
r = await as("authenticated", ADMIN, "insert into revisions (table_name, row_key, action) values ('x', 'y', 'INSERT')");
ok(Boolean(r.error), "nobody writes history by hand");

// No rule lets every signed-in account write (rules that include anon are deliberate public
// inserts, like the "Notify me" sign-ups).
const open = (await db.query(`select tablename, policyname from pg_policies where schemaname = 'public' and cmd <> 'SELECT'
  and roles = array['authenticated']::name[] and coalesce(qual, 'true') = 'true' and coalesce(with_check, 'true') = 'true'`)).rows;
ok(open.length === 0, `no write rule open to every signed-in account${open.length ? ": " + JSON.stringify(open) : ""}`);

console.log(failures ? `\n${failures} FAILED` : "\nall checks passed");
process.exit(failures ? 1 : 0);

// Runs the site's own server code (actions, route handlers, guards) under plain Node, with the
// outside world replaced: cookies and headers, Supabase (an in-memory stand-in) and the photo
// storage. Nothing leaves this machine. Used by actions.test.mjs.
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
export const world = { cookies: new Map(), headers: new Headers(), files: [], mail: [], db: null, auth: null, service: null, leaks: null };
globalThis.__world = world;
// Outside calls: only the leaked-password list, played by `world.leaks(url, init)` (default: no match).
globalThis.fetch = async (url, init) => {
  if (!String(url).startsWith("https://api.pwnedpasswords.com/range/")) throw new Error(`unexpected request to ${url}`);
  return world.leaks ? world.leaks(String(url), init) : new Response("0000000000000000000000000000000000A:0");
};

process.env.R2_ACCOUNT_ID = "test";
process.env.R2_ACCESS_KEY_ID = "test";
process.env.R2_SECRET_ACCESS_KEY = "test";
process.env.R2_BUCKET_NAME = "media";
process.env.R2_PUBLIC_URL = "https://media.test";

const FAKES = {
  "next/headers": `const w = globalThis.__world;
    export const cookies = async () => ({ get: (n) => (w.cookies.has(n) ? { name: n, value: w.cookies.get(n) } : undefined), getAll: () => [...w.cookies].map(([name, value]) => ({ name, value })), has: (n) => w.cookies.has(n), set: (n, v) => void w.cookies.set(n, v), delete: (n) => void w.cookies.delete(n) });
    export const headers = async () => w.headers;`,
  "next/cache": "export const revalidatePath = () => {}; export const revalidateTag = (t) => { (globalThis.refreshedTags ??= []).push(t); }; export const unstable_cache = (f) => f;",
  "next/navigation": "export const redirect = (to) => { throw Object.assign(new Error('redirect'), { to }); }; export const notFound = () => { throw new Error('not found'); }; export const usePathname = () => globalThis.__world.path;",
  "@/lib/supabase/server": "export const createClient = async () => globalThis.__world.client();",
  "@/lib/supabase/admin": "export const serviceClient = () => globalThis.__world.service;",
  "@/lib/turnstile": "export const verifyTurnstile = async () => 'ok';",
  "@/lib/email": "export const emailConfigured = () => true; export const sendMail = async (m) => { globalThis.__world.mail.push(m); return true; };",
  "@aws-sdk/client-s3": `class Command { constructor(input) { this.input = input; } }
    export class PutObjectCommand extends Command {} export class DeleteObjectCommand extends Command {} export class GetObjectCommand extends Command {} export class ListObjectsV2Command extends Command {}
    export class S3Client { async send(c) { if (c instanceof DeleteObjectCommand) globalThis.__world.files.push(c.input.Key); return {}; } }`,
};

const file = (base) => [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find((f) => /\.(ts|tsx|mjs|js|json)$/.test(f) && existsSync(f));
registerHooks({
  resolve(spec, context, next) {
    if (FAKES[spec]) return { url: `fake:${spec}`, format: "module", shortCircuit: true };
    const base = spec.startsWith("@/") ? join(root, spec.slice(2)) : /^\.\.?\//.test(spec) && context.parentURL?.startsWith("file:") ? fileURLToPath(new URL(spec, context.parentURL)) : null;
    const found = base && file(base);
    if (found) return { url: pathToFileURL(found).href, shortCircuit: true };
    // Next's packages have no "exports" map, so plain Node wants the extension.
    return next(/^next\/[a-z]+$/.test(spec) ? `${spec}.js` : spec, context);
  },
  load(url, context, next) {
    return url.startsWith("fake:") ? { format: "module", source: FAKES[url.slice(5)], shortCircuit: true } : next(url, context);
  },
});

/** A stand-in for supabase-js over plain arrays. `denied(table, action)` plays row-level security. */
export function fakeDb(tables, denied = () => false) {
  const from = (table) => {
    const rows = (tables[table] ??= []);
    const tests = [];
    let act = { kind: "select" };
    let single = null;
    const match = () => (denied(table, act.kind) ? [] : rows.filter((r) => tests.every((t) => t(r))));
    const run = () => {
      let out = [];
      if (act.kind === "insert") {
        out = [act.values].flat().map((v) => ({ id: crypto.randomUUID(), created_at: new Date().toISOString(), ...v }));
        rows.push(...out);
      } else {
        out = match();
        if (act.kind === "update") out.forEach((r) => Object.assign(r, act.values));
        if (act.kind === "delete") tables[table] = rows.filter((r) => !out.includes(r));
      }
      const data = act.head ? null : single ? (out[0] ?? null) : act.kind === "select" || act.returning ? out.map((r) => ({ ...r })) : null;
      return { data, count: out.length, error: single === "one" && !out.length ? { message: "no rows" } : null };
    };
    const where = (t) => (tests.push(t), q);
    const q = {
      select: (_c, o) => (act.kind === "select" ? (act.head = o?.head) : (act.returning = true), q),
      insert: (values) => ((act = { kind: "insert", values }), q),
      upsert: (values) => ((act = { kind: "insert", values }), q),
      update: (values) => ((act = { kind: "update", values }), q),
      delete: () => ((act = { kind: "delete" }), q),
      eq: (c, v) => where((r) => r[c] === v),
      is: (c, v) => where((r) => (r[c] ?? null) === v),
      in: (c, vs) => where((r) => vs.includes(r[c])),
      gt: (c, v) => where((r) => r[c] > v),
      gte: (c, v) => where((r) => r[c] >= v),
      order: () => q,
      limit: () => q,
      maybeSingle: () => ((single = "maybe"), q),
      single: () => ((single = "one"), q),
      then: (done, fail) => Promise.resolve().then(run).then(done, fail),
    };
    return q;
  };
  return { from, tables };
}

/** Signs the browser in: `claims` is what the session's JWT says. */
export function signIn({ sub, aal = "aal2", minutesAgo = 0, db, auth = {} }) {
  const at = Math.floor(Date.now() / 1000 - minutesAgo * 60);
  const logged = [];
  world.client = () => ({
    ...db,
    rpc: async (name, args) => (logged.push([name, args]), { data: null, error: null }),
    auth: {
      getClaims: async () => ({ data: sub ? { claims: { sub, email: "admin@example.com", aal, amr: [{ method: "password", timestamp: at }, ...(aal === "aal2" ? [{ method: "totp", timestamp: at }] : [])] } } : null, error: null }),
      getUser: async () => ({ data: { user: null } }),
      signOut: async (o) => (logged.push(["signOut", o]), { error: null }),
      ...auth,
    },
  });
  return logged;
}

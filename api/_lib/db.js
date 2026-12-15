// Database access. Production: Neon Postgres over HTTP (DATABASE_URL from the Vercel ↔ Neon integration).
// Local development: any postgres://localhost URL uses the `pg` driver.
import { readFileSync } from "node:fs";
import { HttpError } from "./util.js";

const DEFAULT_CONTENT = JSON.parse(readFileSync(new URL("../../content/default.json", import.meta.url), "utf8"));
export const defaultContent = () => structuredClone(DEFAULT_CONTENT);

const URL_ = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const dbConfigured = () => Boolean(URL_);

let ready = null;

async function connect() {
  let q;
  if (/@(localhost|127\.0\.0\.1)[:/]/.test(URL_)) {
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({ connectionString: URL_, max: 3 });
    q = async (text, params = []) => (await pool.query(text, params)).rows;
  } else {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(URL_);
    q = (text, params = []) => sql.query(text, params);
  }
  await migrate(q);
  return q;
}

async function migrate(q) {
  await q(`create table if not exists site_content (
    id int primary key default 1 check (id = 1),
    data jsonb not null,
    updated_at timestamptz not null default now()
  )`);
  await q(`create table if not exists registrations (
    id bigserial primary key,
    created_at timestamptz not null default now(),
    event_id text not null,
    email text not null,
    first_name text, last_name text, phone text, ticket text,
    data jsonb not null,
    duplicate boolean not null default false,
    selected boolean not null default false,
    code text unique,
    invited_at timestamptz,
    confirm_sent boolean not null default false,
    ip text
  )`);
  await q(`create index if not exists registrations_event_email on registrations (event_id, lower(email))`);
  await q(`create table if not exists rate_hits (key text not null, at timestamptz not null default now())`);
  await q(`create index if not exists rate_hits_key_at on rate_hits (key, at)`);
}

/** Returns a query function: (sql, params) => rows */
export async function db() {
  if (!URL_) throw new HttpError(503, "Database is not configured (DATABASE_URL).");
  if (!ready) ready = connect().catch((e) => { ready = null; throw e; });
  return ready;
}

export async function getContent() {
  if (!URL_) return { data: defaultContent(), updatedAt: null, fallback: true };
  const q = await db();
  const rows = await q(`select data, updated_at from site_content where id = 1`);
  if (!rows.length) return { data: defaultContent(), updatedAt: null };
  return { data: withNewDefaults(rows[0].data), updatedAt: new Date(rows[0].updated_at).toISOString() };
}

/** Content saved before a field existed gets that field's default (e.g. registration guidelines). */
function withNewDefaults(data) {
  const def = DEFAULT_CONTENT.settings.registration;
  const reg = data.settings?.registration;
  if (reg) for (const k of ["guidelines", "guidelinesEn"]) if (!Array.isArray(reg[k])) reg[k] = [...def[k]];
  // ticket prices added later: fill empty fields of the same ticket id
  if (reg && Array.isArray(reg.tickets)) for (const t of reg.tickets) {
    const dt = def.tickets.find((x) => x.id === t.id);
    if (dt) for (const [k, v] of Object.entries(dt)) if (typeof v === "string" && v && !t[k]) t[k] = v;
  }
  if (data.settings && !data.settings.filimo) data.settings.filimo = structuredClone(DEFAULT_CONTENT.settings.filimo);

  // Archive content shipped with the site fills in events the admin hasn't filled yet:
  // empty lists/fields get the default; anything the admin entered is kept as is.
  if (Array.isArray(data.events)) {
    for (const de of DEFAULT_CONTENT.events) {
      const e = data.events.find((x) => x.id === de.id);
      if (!e) continue;
      for (const [k, v] of Object.entries(de)) {
        if (Array.isArray(v)) {
          if (v.length && !(e[k] || []).length) e[k] = structuredClone(v);
          else if (Array.isArray(e[k])) {
            // same person/sponsor already saved: fill fields added later (e.g. cut-out photo)
            for (const item of e[k]) {
              const di = v.find((x) => x && item && typeof x === "object" && ((x.name && x.name === item.name) || (x.photo && x.photo === item.photo)));
              if (!di) continue;
              for (const [ik, iv] of Object.entries(di)) if (typeof iv === "string" && iv && !item[ik]) item[ik] = iv;
              // a short name completed later (e.g. "درویش" → "محمد درویش"); a name the admin changed otherwise is kept
              if (di.photo && di.photo === item.photo && di.name !== item.name && item.name && di.name.includes(item.name) && (di.nameEn || "").includes(item.nameEn || "")) {
                item.name = di.name; if (di.nameEn) item.nameEn = di.nameEn;
              }
            }
          }
        }
        else if (typeof v === "string" && v && !e[k]) e[k] = v;
      }
    }
  }
  return data;
}

/** Optimistic save: fails with 409 if someone else saved since `expectedUpdatedAt`. */
export async function saveContent(data, expectedUpdatedAt) {
  const q = await db();
  const cur = await q(`select updated_at from site_content where id = 1`);
  const curAt = cur.length ? new Date(cur[0].updated_at).toISOString() : null;
  if (curAt !== (expectedUpdatedAt || null)) {
    throw new HttpError(409, "محتوا توسط ادمین دیگری تغییر کرده است. صفحه را رفرش کنید و دوباره تغییرات را اعمال کنید.");
  }
  const rows = await q(
    `insert into site_content (id, data, updated_at) values (1, $1::jsonb, now())
     on conflict (id) do update set data = excluded.data, updated_at = now()
     returning updated_at`,
    [JSON.stringify(data)]
  );
  return new Date(rows[0].updated_at).toISOString();
}

/** Simple sliding-window rate limit stored in Postgres. Returns true if allowed. */
export async function rateLimit(key, max, minutes) {
  const q = await db();
  const rows = await q(`select count(*)::int as n from rate_hits where key = $1 and at > now() - ($2 || ' minutes')::interval`, [key, String(minutes)]);
  if (rows[0].n >= max) return false;
  await q(`insert into rate_hits (key) values ($1)`, [key]);
  if (Math.random() < 0.05) await q(`delete from rate_hits where at < now() - interval '1 day'`);
  return true;
}

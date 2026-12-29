import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
const db = new PGlite();
await db.exec(`
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  create role anon nologin;
  create role authenticated nologin;
`);
const dir = "supabase/migrations";
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
for (const f of files) {
  try {
    await db.exec(readFileSync(`${dir}/${f}`, "utf8"));
    console.log("OK:", f);
  } catch (e) {
    console.log("FALHOU:", f, "->", e.message);
  }
}
const t = await db.query(`select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and relname in ('user_roles','profiles','orders','coupons') order by 1`);
console.log("tabelas:", t.rows.map(r=>r.relname));
process.exit(0);

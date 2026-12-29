import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
await db.exec(`
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  create role anon nologin;
  create role authenticated nologin;
`);
const sql = (await import("node:fs")).readFileSync("supabase/migrations/20261224000001_identidade.sql", "utf8");
// divide em statements por ";" no fim de linha (evita quebras dentro de $$...$$)
const stmts = [];
let cur = "", inDollar = false, dollarTag = "";
const lines = sql.split("\n");
for (const line of lines) {
  cur += line + "\n";
  const tags = line.match(/\$\$/g);
  if (tags) {
    // controla bloco $$ 
    for (const t of tags) {
      if (!inDollar) { inDollar = true; dollarTag = "$$"; }
      else { inDollar = false; }
    }
  }
  if (!inDollar && /;\s*$/.test(line)) { stmts.push(cur); cur = ""; }
}
console.log("statements:", stmts.length);
for (let i = 0; i < stmts.length; i++) {
  try {
    await db.exec(stmts[i]);
  } catch (e) {
    console.log(`FALHOU stmt #${i}:`, e.message);
    console.log("----\n" + stmts[i].slice(0, 400));
    process.exit(1);
  }
}
console.log("0001 OK inteira");
process.exit(0);

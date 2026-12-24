/**
 * Gera supabase/seed_catalogo_demo.sql a partir de src/data/catalog.ts.
 * Uso: npx --yes tsx scripts/generate-seed.ts > supabase/seed_catalogo_demo.sql
 * (rode de novo se os dados demo mudarem; o SQL gerado vai para o git).
 */
import { categories, products } from "../src/data/catalog";

const q = (s: string) => s.replace(/'/g, "''");

let out = `-- ============================================================
-- CYBER STORE — SEED DEMO (gerado por scripts/generate-seed.ts)
-- AVISO: dados de DESENVOLVIMENTO — NÃO usar em produção real.
-- Execute após as migrations 0001 e 0002 (docs/supabase-setup.md).
-- ============================================================

`;

out += `delete from public.product_variants;\ndelete from public.product_images;\ndelete from public.products;\ndelete from public.categories;\n\n`;

out += `insert into public.categories (slug, name, description, position) values\n`;
out += categories
  .map((c, i) => `  ('${q(c.slug)}', '${q(c.name)}', '${q(c.description)}', ${i})`)
  .join(",\n");
out += `\non conflict (slug) do nothing;\n\n`;

for (const p of products) {
  const compareAt = p.compareAtCents != null ? String(p.compareAtCents) : "null";
  const cost = p.costCents != null ? String(p.costCents) : "null";
  const specs = JSON.stringify(p.specs).replace(/'/g, "''");
  out += `insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  '${q(p.slug)}', '${q(p.name)}', '${q(p.description)}', '${q(p.brand)}', '${q(p.sku)}',
  c.id, ${p.priceCents}, ${cost}, ${compareAt}, ${p.stock}, ${p.weightG}, ${p.warrantyMonths},
  '${specs}'::jsonb, ${p.active}, ${Boolean(p.featured)}, ${Boolean(p.bestSeller)},
  '${p.createdAt}'::timestamptz
from public.categories c where c.slug = '${q(p.categorySlug)}'
on conflict (slug) do nothing;

`;
  if (p.variants) {
    for (const v of p.variants) {
      for (const value of v.values) {
        out += `insert into public.product_variants (product_id, option_name, option_value)
select id, '${q(v.name)}', '${q(value)}' from public.products where slug = '${q(p.slug)}'
on conflict (product_id, option_name, option_value) do nothing;

`;
      }
    }
  }
}

out += `-- Fim do seed demo.\n`;

process.stdout.write(out);

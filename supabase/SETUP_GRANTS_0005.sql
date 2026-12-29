-- CYBER STORE — migration 0005 (grants). Rode SOMENTE este arquivo no SQL Editor.

-- =====================================================================
-- 0005 — Permissões de tabela (GRANT) para os papéis da API do Supabase.
-- O RLS (migrations 0001–0004) continua decidindo QUAIS linhas cada um vê
-- ou altera. Esta migration só libera os comandos SQL que as políticas
-- já preveem — nada além disso.
-- Idempotente: pode rodar mais de uma vez sem erro.
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Leitura pública (visitante sem login): catálogo e tarifas de frete.
grant select on public.categories, public.products,
  public.product_images, public.product_variants, public.shipping_rates
  to anon;

-- Usuário logado: leitura limitada pelo RLS (dono ou staff).
grant select on public.profiles, public.user_roles, public.addresses,
  public.orders, public.order_items, public.coupons, public.coupon_redemptions,
  public.categories, public.products, public.product_images,
  public.product_variants, public.shipping_rates
  to authenticated;

-- Escrita do próprio usuário (perfil e endereços).
grant update on public.profiles to authenticated;
grant insert, update, delete on public.addresses to authenticated;

-- Escrita do staff (painel admin): o RLS restringe a manager/admin.
grant insert, update, delete on public.categories, public.products,
  public.product_images, public.product_variants,
  public.coupons, public.shipping_rates to authenticated;
grant update on public.orders to authenticated;
grant insert, update, delete on public.user_roles to authenticated;

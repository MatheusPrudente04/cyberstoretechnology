-- ============================================================
-- CYBER STORE — Migration 0002: Catálogo (Fase 3)
-- Execute UMA vez no SQL Editor do Supabase, APÓS a 0001.
-- Guia completo: docs/supabase-setup.md
--
-- Regras do Cap. 18: valores em centavos inteiros, timestamps,
-- exclusão lógica (deleted_at) e RLS em todas as tabelas.
-- ============================================================

-- ------------------------------------------------------------
-- categories: departamentos da loja
-- ------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  parent_id uuid references public.categories (id),
  position integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- products: produtos da loja (snapshot de preço vive no pedido)
-- ------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  brand text not null,
  sku text not null unique,
  category_id uuid not null references public.categories (id),
  price_cents integer not null check (price_cents > 0),
  cost_cents integer check (cost_cents is null or cost_cents >= 0),
  compare_at_cents integer check (compare_at_cents is null or compare_at_cents > 0),
  stock integer not null default 0 check (stock >= 0),
  weight_g integer not null default 0,
  warranty_months integer not null default 12,
  specs jsonb not null default '{}'::jsonb,
  supplier_ref text, -- referência p/ fornecedor (dropshipping — Fase 7)
  active boolean not null default true,
  featured boolean not null default false,
  best_seller boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint products_price_vs_compare
    check (compare_at_cents is null or compare_at_cents > price_cents)
);

create index products_category_id_idx on public.products (category_id);
create index products_active_idx on public.products (active) where deleted_at is null;
create index products_created_at_idx on public.products (created_at desc);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- product_images: galeria (imagens hospedadas no Storage — Fase 3+)
-- ------------------------------------------------------------
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text not null default '',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_id_idx on public.product_images (product_id);

-- ------------------------------------------------------------
-- product_variants: opções (cor, tamanho…) — Cap. 18
-- ------------------------------------------------------------
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  option_name text not null,
  option_value text not null,
  price_cents integer check (price_cents is null or price_cents > 0),
  stock integer not null default 0 check (stock >= 0),
  sku text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, option_name, option_value)
);

create trigger product_variants_set_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- RLS
-- ------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;

-- Leitura pública de categorias ativas; gestão por manager/admin.
create policy "categories_public_read"
  on public.categories for select
  using (
    (active = true and deleted_at is null)
    or public.has_role('manager')
    or public.has_role('admin')
  );

create policy "categories_manage"
  on public.categories for all
  using (public.has_role('manager') or public.has_role('admin'))
  with check (public.has_role('manager') or public.has_role('admin'));

-- Leitura pública de produtos ativos; gestão por manager/admin.
create policy "products_public_read"
  on public.products for select
  using (
    (active = true and deleted_at is null)
    or public.has_role('manager')
    or public.has_role('admin')
  );

create policy "products_manage"
  on public.products for all
  using (public.has_role('manager') or public.has_role('admin'))
  with check (public.has_role('manager') or public.has_role('admin'));

-- Imagens/variantes seguem a visibilidade do produto.
create policy "product_images_public_read"
  on public.product_images for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and (
          (p.active = true and p.deleted_at is null)
          or public.has_role('manager')
          or public.has_role('admin')
        )
    )
  );

create policy "product_images_manage"
  on public.product_images for all
  using (public.has_role('manager') or public.has_role('admin'))
  with check (public.has_role('manager') or public.has_role('admin'));

create policy "product_variants_public_read"
  on public.product_variants for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and (
          (p.active = true and p.deleted_at is null)
          or public.has_role('manager')
          or public.has_role('admin')
        )
    )
  );

create policy "product_variants_manage"
  on public.product_variants for all
  using (public.has_role('manager') or public.has_role('admin'))
  with check (public.has_role('manager') or public.has_role('admin'));

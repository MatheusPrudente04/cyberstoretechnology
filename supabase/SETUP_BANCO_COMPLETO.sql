-- CYBER STORE — setup do banco (migrations 0001 a 0004). Cole e rode UMA vez no SQL Editor.

-- ===== 20261224000001_identidade.sql =====
-- ============================================================
-- CYBER STORE — Migration 0001: Identidade e acesso (Fase 3)
-- Execute UMA vez no SQL Editor do Supabase (ou via CLI).
-- Guia completo: docs/supabase-setup.md
-- ============================================================

-- Papéis do sistema (Cap. 5: customer, support, manager, admin)
create type public.user_role as enum ('customer', 'support', 'manager', 'admin');

-- updated_at automático em qualquer UPDATE
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------
-- user_roles: papel de acesso por usuário
-- ------------------------------------------------------------
create table public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_roles_set_updated_at
  before update on public.user_roles
  for each row execute function public.set_updated_at();

-- Verifica o papel do usuário logado.
-- SECURITY DEFINER: lê user_roles sem passar pela RLS dela (evita recursão).
create or replace function public.has_role(target public.user_role)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role = target
  );
$$;

-- ------------------------------------------------------------
-- profiles: dados públicos do usuário ligados a auth.users
-- ------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  email text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- addresses: endereços de entrega (usados no checkout — Fase 5)
-- ------------------------------------------------------------
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text,
  recipient text not null,
  street text not null,
  number text not null,
  complement text,
  district text,
  city text not null,
  state char(2) not null,
  cep text not null,
  country char(2) not null default 'BR',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index addresses_user_id_idx on public.addresses (user_id);

create trigger addresses_set_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Trigger: ao criar usuário no Auth, cria profile + papel padrão
-- ------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, '')
  );
  insert into public.user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- RLS: habilitado em todas as tabelas
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.addresses enable row level security;

-- profiles: o próprio usuário lê/atualiza; admin lê tudo.
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.has_role('admin'));

create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "profiles_update_admin"
  on public.profiles for update
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

-- user_roles: o próprio usuário vê o seu papel; admin gerencia todos.
create policy "user_roles_select_own"
  on public.user_roles for select
  using (user_id = auth.uid());

create policy "user_roles_select_admin"
  on public.user_roles for select
  using (public.has_role('admin'));

create policy "user_roles_manage_admin"
  on public.user_roles for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

-- addresses: CRUD exclusivo do dono (exclusão lógica via deleted_at).
create policy "addresses_select_own"
  on public.addresses for select
  using (user_id = auth.uid());

create policy "addresses_insert_own"
  on public.addresses for insert
  with check (user_id = auth.uid());

create policy "addresses_update_own"
  on public.addresses for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "addresses_delete_own"
  on public.addresses for delete
  using (user_id = auth.uid());

-- ===== 20261224000002_catalogo.sql =====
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

-- ===== 20261224000003_politicas_admin_fase4.sql =====
-- ============================================================
-- CYBER STORE — Migration 0003: políticas p/ painel admin (Fase 4)
-- Execute UMA vez no SQL Editor, APÓS 0001 e 0002.
-- ============================================================

-- Gestores (manager) também veem perfis — página "Clientes" do admin.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (
    id = auth.uid()
    or public.has_role('manager')
    or public.has_role('admin')
  );

-- Gestores também veem papéis de todos os usuários — página "Clientes".
create policy "user_roles_select_manager"
  on public.user_roles for select
  using (public.has_role('manager'));

-- ===== 20261224000004_checkout.sql =====
-- ============================================================
-- CYBER STORE — Migration 0004: Checkout (Fase 5)
--
-- Tabelas: orders, order_items, coupons, coupon_redemptions,
--          shipping_rates
-- Funções: digits_only, get_freight_info, validate_coupon,
--          quote_order, create_order
--
-- REGRA DE OURO: todo dinheiro é recalculado AQUI (servidor).
-- O frontend envia apenas forma (ids, quantidades, endereço, CEP,
-- cupom) — preços nunca vêm do cliente. Os itens do pedido guardam
-- SNAPSHOT de nome/preço no momento da compra (Cap. 18).
--
-- Execute UMA vez no SQL Editor, APÓS 0001–0003.
-- ============================================================

create type public.order_status as enum (
  'pending_payment', 'paid', 'processing', 'shipped',
  'delivered', 'cancelled', 'refunded'
);

create type public.coupon_type as enum ('percent', 'fixed');

-- ------------------------------------------------------------
-- shipping_rates: tarifas de frete por faixa de CEP.
-- Configuração da loja (Fase 8 liga transportadoras reais).
-- ------------------------------------------------------------
create table public.shipping_rates (
  id uuid primary key default gen_random_uuid(),
  cep_start char(8) not null,
  cep_end char(8) not null,
  base_cents integer not null check (base_cents >= 0),
  per_kg_cents integer not null default 0 check (per_kg_cents >= 0),
  estimated_days integer not null default 7 check (estimated_days > 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shipping_rates_cep_order check (cep_start <= cep_end)
);

create trigger shipping_rates_set_updated_at
  before update on public.shipping_rates
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- orders: pedido com snapshot financeiro completo.
-- status inicia em 'pending_payment' (pagamento = Fase 6).
-- ------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  number bigint generated always as identity unique,
  status public.order_status not null default 'pending_payment',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  freight_cents integer not null default 0 check (freight_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  coupon_code text,
  cep char(8) not null,
  recipient text not null,
  street text not null,
  street_number text not null,
  complement text,
  district text,
  city text not null,
  state char(2) not null,
  country char(2) not null default 'BR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  cancelled_at timestamptz
);

create index orders_user_id_idx on public.orders (user_id, created_at desc);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- order_items: snapshot de produto/preço por item (Cap. 18).
-- product_id é on delete set null: o pedido sobrevive à saída
-- do produto do catálogo (o snapshot é a verdade).
-- ------------------------------------------------------------
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  name text not null,
  sku text,
  brand text,
  slug text,
  variant text,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity > 0 and quantity <= 99),
  line_total_cents integer not null check (line_total_cents >= 0),
  created_at timestamptz not null default now()
);

create index order_items_order_id_idx on public.order_items (order_id);

-- ------------------------------------------------------------
-- coupons: códigos de desconto (sem dados demo — criados pelo dono).
-- redeemed_count só incrementa no PAGAMENTO (Fase 6): pedidos
-- abandonados não consomem cupom.
-- ------------------------------------------------------------
create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type public.coupon_type not null,
  value integer not null check (value > 0),
  min_order_cents integer not null default 0 check (min_order_cents >= 0),
  max_redemptions integer check (max_redemptions is null or max_redemptions > 0),
  redeemed_count integer not null default 0 check (redeemed_count >= 0),
  starts_at timestamptz,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint coupons_value_percent check (type <> 'percent' or value <= 100)
);

create trigger coupons_set_updated_at
  before update on public.coupons
  for each row execute function public.set_updated_at();

create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (coupon_id, order_id)
);

-- ------------------------------------------------------------
-- RLS
-- ------------------------------------------------------------
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.shipping_rates enable row level security;

-- orders: dono lê os seus; staff lê/edita todos.
-- INSERT é exclusivo da função create_order (security definer);
-- não existe política de insert p/ usuários comuns.
create policy "orders_select_own"
  on public.orders for select
  using (user_id = auth.uid());

create policy "orders_select_staff"
  on public.orders for select
  using (public.has_role('manager') or public.has_role('admin'));

create policy "orders_update_staff"
  on public.orders for update
  using (public.has_role('manager') or public.has_role('admin'))
  with check (public.has_role('manager') or public.has_role('admin'));

-- order_items: visíveis junto com o pedido.
create policy "order_items_select"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.user_id = auth.uid()
    )
    or public.has_role('manager')
    or public.has_role('admin')
  );

-- coupons: sem leitura p/ clientes (validação via validate_coupon,
-- security definer); staff gerencia.
create policy "coupons_select_staff"
  on public.coupons for select
  using (public.has_role('manager') or public.has_role('admin'));

create policy "coupons_manage_staff"
  on public.coupons for all
  using (public.has_role('manager') or public.has_role('admin'))
  with check (public.has_role('manager') or public.has_role('admin'));

-- coupon_redemptions: criados no pagamento (Fase 6); staff consulta.
create policy "coupon_redemptions_staff"
  on public.coupon_redemptions for all
  using (public.has_role('manager') or public.has_role('admin'))
  with check (public.has_role('manager') or public.has_role('admin'));

-- shipping_rates: tarifas ativas são informação pública de frete;
-- staff gerencia.
create policy "shipping_rates_public_read"
  on public.shipping_rates for select
  using (active);

create policy "shipping_rates_manage_staff"
  on public.shipping_rates for all
  using (public.has_role('manager') or public.has_role('admin'))
  with check (public.has_role('manager') or public.has_role('admin'));

-- ============================================================
-- FUNÇÕES (dinheiro calculado SOMENTE aqui)
-- ============================================================

/** Remove tudo que não é dígito (normalização de CEP). */
create or replace function public.digits_only(p text)
returns text
language sql
immutable
as $$
  select regexp_replace(coalesce(p, ''), '\D', '', 'g');
$$;

/**
 * get_freight_info: frete por CEP + peso.
 * Fórmula: base_cents + ceil(peso_kg) * per_kg_cents (mínimo 1 kg).
 * Retorna { available, freight_cents, estimated_days }.
 * available=false quando não há tarifa para o CEP (ou CEP inválido).
 */
create or replace function public.get_freight_info(p_cep text, p_weight_g bigint)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rate public.shipping_rates%rowtype;
  v_cep text;
  v_kg int;
begin
  v_cep := public.digits_only(p_cep);
  if length(v_cep) <> 8 then
    return jsonb_build_object('available', false, 'freight_cents', null, 'estimated_days', null);
  end if;

  select * into v_rate
    from public.shipping_rates
    where active
      and v_cep >= cep_start
      and v_cep <= cep_end
    order by cep_start
    limit 1;

  if not found then
    return jsonb_build_object('available', false, 'freight_cents', null, 'estimated_days', null);
  end if;

  v_kg := greatest(1, ceil(greatest(coalesce(p_weight_g, 0), 0) / 1000.0)::int);
  return jsonb_build_object(
    'available', true,
    'freight_cents', v_rate.base_cents + v_kg * v_rate.per_kg_cents,
    'estimated_days', v_rate.estimated_days
  );
end;
$$;

/**
 * validate_coupon: valida regras e devolve o desconto.
 * Nunca lança exceção (útil para cotação); create_order converte
 * inválida em erro. Sem código → desconto 0, válido.
 */
create or replace function public.validate_coupon(p_code text, p_subtotal_cents bigint)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.coupons%rowtype;
  v_discount bigint := 0;
  v_code text := nullif(trim(coalesce(p_code, '')), '');
begin
  if v_code is null then
    return jsonb_build_object(
      'valid', true, 'discount_cents', 0, 'code', null, 'message', null
    );
  end if;

  select * into c
    from public.coupons
    where upper(code) = upper(v_code) and active
    limit 1;

  if not found then
    return jsonb_build_object(
      'valid', false, 'discount_cents', 0, 'code', null,
      'message', 'Cupom não encontrado ou inativo.'
    );
  end if;

  if c.starts_at is not null and now() < c.starts_at then
    return jsonb_build_object(
      'valid', false, 'discount_cents', 0, 'code', c.code,
      'message', 'Cupom ainda não está ativo.'
    );
  end if;

  if c.expires_at is not null and now() > c.expires_at then
    return jsonb_build_object(
      'valid', false, 'discount_cents', 0, 'code', c.code,
      'message', 'Cupom expirado.'
    );
  end if;

  if c.max_redemptions is not null and c.redeemed_count >= c.max_redemptions then
    return jsonb_build_object(
      'valid', false, 'discount_cents', 0, 'code', c.code,
      'message', 'Cupom esgotado.'
    );
  end if;

  if coalesce(p_subtotal_cents, 0) < c.min_order_cents then
    return jsonb_build_object(
      'valid', false, 'discount_cents', 0, 'code', c.code,
      'message', 'Pedido mínimo não atingido para este cupom.'
    );
  end if;

  if c.type = 'percent' then
    v_discount := round(coalesce(p_subtotal_cents, 0) * c.value / 100.0);
  else
    v_discount := c.value;
  end if;

  -- desconto nunca pode deixar o subtotal negativo
  v_discount := least(v_discount, coalesce(p_subtotal_cents, 0));

  return jsonb_build_object(
    'valid', true, 'discount_cents', v_discount, 'code', c.code, 'message', null
  );
end;
$$;

/**
 * quote_order: cotação SEM gravar nada.
 * lê preços/estoque/peso do banco e devolve o resumo completo.
 * freight_cents = null → frete indisponível p/ o CEP.
 */
create or replace function public.quote_order(
  p_items jsonb,
  p_cep text,
  p_coupon_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subtotal bigint := 0;
  v_weight bigint := 0;
  v_freight jsonb;
  v_coupon jsonb;
  v_discount int := 0;
  v_lines jsonb := '[]'::jsonb;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty int;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > 100 then
    raise exception 'Carrinho inválido.' using errcode = '22023';
  end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 99 then
      raise exception 'Quantidade inválida para um item.' using errcode = '22023';
    end if;

    select * into v_product
      from public.products
      where id = (v_item->>'product_id')::uuid
        and active
        and deleted_at is null;

    if not found then
      raise exception 'Produto indisponível no catálogo.' using errcode = '22023';
    end if;

    v_subtotal := v_subtotal + v_product.price_cents * v_qty;
    v_weight := v_weight + v_product.weight_g * v_qty;

    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'product_id', v_product.id,
      'name', v_product.name,
      'slug', v_product.slug,
      'brand', v_product.brand,
      'sku', v_product.sku,
      'variant', nullif(coalesce(v_item->>'variant', ''), ''),
      'unit_price_cents', v_product.price_cents,
      'quantity', v_qty,
      'line_total_cents', v_product.price_cents * v_qty,
      'stock', v_product.stock,
      'stock_ok', v_product.stock >= v_qty
    ));
  end loop;

  v_freight := public.get_freight_info(p_cep, v_weight);
  v_coupon := public.validate_coupon(p_coupon_code, v_subtotal);

  if (v_coupon->>'valid')::boolean then
    v_discount := (v_coupon->>'discount_cents')::int;
  end if;

  return jsonb_build_object(
    'subtotal_cents', v_subtotal,
    'freight_cents',
      case when (v_freight->>'available')::boolean
           then (v_freight->>'freight_cents')::int
           else null end,
    'estimated_days', case when (v_freight->>'available')::boolean
           then (v_freight->>'estimated_days')::int
           else null end,
    'discount_cents', v_discount,
    'total_cents',
      case when (v_freight->>'available')::boolean
           then greatest(v_subtotal + (v_freight->>'freight_cents')::int - v_discount, 0)
           else null end,
    'weight_g', v_weight,
    'items', v_lines,
    'coupon', v_coupon
  );
end;
$$;

/**
 * create_order: cria o pedido ATOMICAMENTE (uma transação):
 * valida itens com lock, recalcula tudo, grava snapshot, baixa
 * estoque e salva endereço. Qualquer falha → rollback total.
 *
 * p_items    : [{ product_id, quantity, variant? }]   (sem preços!)
 * p_address  : { recipient, street, street_number, complement?,
 *                district, city, state, country? }
 * p_cep      : 8 dígitos
 * p_coupon_code : opcional
 */
create or replace function public.create_order(
  p_items jsonb,
  p_address jsonb,
  p_cep text,
  p_coupon_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_cep text := public.digits_only(p_cep);
  v_address jsonb := coalesce(p_address, '{}'::jsonb);
  v_code text := nullif(trim(coalesce(p_coupon_code, '')), '');
  v_subtotal bigint := 0;
  v_weight bigint := 0;
  v_freight jsonb;
  v_coupon jsonb;
  v_discount int := 0;
  v_order_id uuid;
  v_order_number bigint;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty int;
begin
  if v_user is null then
    raise exception 'Sessão necessária para finalizar a compra.' using errcode = '42501';
  end if;

  if length(v_cep) <> 8 then
    raise exception 'CEP inválido.' using errcode = '22023';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > 100 then
    raise exception 'Carrinho inválido.' using errcode = '22023';
  end if;

  if coalesce(v_address->>'recipient', '') = ''
     or coalesce(v_address->>'street', '') = ''
     or coalesce(v_address->>'street_number', '') = ''
     or coalesce(v_address->>'city', '') = ''
     or coalesce(v_address->>'state', '') = '' then
    raise exception 'Endereço de entrega incompleto.' using errcode = '22023';
  end if;

  -- PASSO 1: valida e TRAVA as linhas dos produtos (for update)
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 99 then
      raise exception 'Quantidade inválida para um item.' using errcode = '22023';
    end if;

    select * into v_product
      from public.products
      where id = (v_item->>'product_id')::uuid
        and active
        and deleted_at is null
      for update;

    if not found then
      raise exception 'Produto indisponível no catálogo.' using errcode = '22023';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Estoque insuficiente para "%".', v_product.name using errcode = '22023';
    end if;

    v_subtotal := v_subtotal + v_product.price_cents * v_qty;
    v_weight := v_weight + v_product.weight_g * v_qty;
  end loop;

  v_freight := public.get_freight_info(v_cep, v_weight);
  if not (v_freight->>'available')::boolean then
    raise exception 'Frete indisponível para o CEP informado.' using errcode = '22023';
  end if;

  v_coupon := public.validate_coupon(v_code, v_subtotal);
  if v_code is not null and not (v_coupon->>'valid')::boolean then
    raise exception '%', coalesce(v_coupon->>'message', 'Cupom inválido.') using errcode = '22023';
  end if;
  v_discount := (v_coupon->>'discount_cents')::int;

  insert into public.orders (
    user_id, status, subtotal_cents, freight_cents, discount_cents, total_cents,
    coupon_code, cep, recipient, street, street_number, complement, district,
    city, state, country
  ) values (
    v_user, 'pending_payment', v_subtotal,
    (v_freight->>'freight_cents')::int, v_discount,
    greatest(v_subtotal + (v_freight->>'freight_cents')::int - v_discount, 0),
    v_coupon->>'code', v_cep,
    nullif(v_address->>'recipient', ''),
    nullif(v_address->>'street', ''),
    nullif(v_address->>'street_number', ''),
    nullif(v_address->>'complement', ''),
    nullif(v_address->>'district', ''),
    nullif(v_address->>'city', ''),
    upper(left(v_address->>'state', 2)),
    coalesce(nullif(v_address->>'country', ''), 'BR')
  )
  returning id, number into v_order_id, v_order_number;

  -- PASSO 2: snapshot dos itens + baixa de estoque
  -- (linhas travadas no passo 1 — nesse meio-tempo ninguém altera)
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;
    select * into v_product from public.products where id = (v_item->>'product_id')::uuid;

    insert into public.order_items (
      order_id, product_id, name, sku, brand, slug, variant,
      unit_price_cents, quantity, line_total_cents
    ) values (
      v_order_id, v_product.id, v_product.name, v_product.sku, v_product.brand,
      v_product.slug, nullif(coalesce(v_item->>'variant', ''), ''),
      v_product.price_cents, v_qty, v_product.price_cents * v_qty
    );

    update public.products
      set stock = stock - v_qty, updated_at = now()
      where id = v_product.id;
  end loop;

  -- salva o endereço p/ reutilização futura (sem duplicar)
  if not exists (
    select 1 from public.addresses a
    where a.user_id = v_user
      and a.deleted_at is null
      and a.street = nullif(v_address->>'street', '')
      and a.number = nullif(v_address->>'street_number', '')
      and a.cep = v_cep
  ) then
    insert into public.addresses (
      user_id, label, recipient, street, number, complement, district,
      city, state, cep, country, is_default
    ) values (
      v_user,
      case when not exists (select 1 from public.addresses a2 where a2.user_id = v_user)
           then 'Principal' else null end,
      nullif(v_address->>'recipient', ''),
      nullif(v_address->>'street', ''),
      nullif(v_address->>'street_number', ''),
      nullif(v_address->>'complement', ''),
      nullif(v_address->>'district', ''),
      nullif(v_address->>'city', ''),
      upper(left(v_address->>'state', 2)),
      v_cep,
      coalesce(nullif(v_address->>'country', ''), 'BR'),
      not exists (select 1 from public.addresses a3 where a3.user_id = v_user)
    );
  end if;

  return jsonb_build_object(
    'order_id', v_order_id,
    'number', v_order_number,
    'status', 'pending_payment',
    'subtotal_cents', v_subtotal,
    'freight_cents', (v_freight->>'freight_cents')::int,
    'discount_cents', v_discount,
    'total_cents', greatest(v_subtotal + (v_freight->>'freight_cents')::int - v_discount, 0)
  );
end;
$$;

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

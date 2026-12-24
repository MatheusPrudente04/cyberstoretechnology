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

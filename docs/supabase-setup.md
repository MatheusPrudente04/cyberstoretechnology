# Guia Supabase — Fase 3 (passo a passo do owner)

Este guia configura o banco, a autenticação e o catálogo real da Cyber Store.
Sem seguir este guia, o app continua rodando em **modo demo** (catálogo local de
desenvolvimento) e as APIs de login respondem `503` com honestidade — nada é
simulado.

---

## O que já está pronto no código

| Item | Arquivo |
| --- | --- |
| Migration 0001 — identidade (profiles, user_roles, addresses, trigger, RLS) | `supabase/migrations/20261224000001_identidade.sql` |
| Migration 0002 — catálogo (categories, products, images, variants, RLS) | `supabase/migrations/20261224000002_catalogo.sql` |
| Migration 0003 — leitura admin (perfis/papéis p/ manager) | `supabase/migrations/20261224000003_politicas_admin_fase4.sql` |
| Migration 0004 — checkout (orders, order_items, coupons, shipping_rates + funções) | `supabase/migrations/20261224000004_checkout.sql` |
| Seed DEMO (gerado, não edite à mão) | `supabase/seed_catalogo_demo.sql` |
| Seed de fretes DEMO (3 faixas de CEP — edite no painel após rodar) | `supabase/seed_fretes_demo.sql` |
| Clientes Supabase (browser/server) + proxy de sessão | `src/lib/supabase/*`, `src/proxy.ts` |
| APIs: registro, login, logout, sessão | `src/app/api/auth/*` |
| Telas: `/login`, `/cadastro`, `/conta` | `src/app/(auth)/*`, `src/app/conta/*` |
| Camada de dados (Supabase → fallback demo) | `src/lib/data/catalog.ts` |

---

## Passo 1 — Criar o projeto no Supabase

1. Acesse <https://supabase.com> e crie uma conta (free tier atende).
2. **New project**:
   - Nome: `cyber-store` (ou o que preferir)
   - Região: **South America (São Paulo)** — menor latência para o Brasil
   - Senha do banco: gere uma forte e **guarde** (só para acesso direto ao Postgres)
3. Aguarde o provisionamento (1–2 min).

## Passo 2 — Coletar as credenciais

Em **Project Settings → API** (ou no diálogo **Connect**):

| Valor no Supabase | Variável no `.env.local` |
| --- | --- |
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` |
| Publishable key (chave `sb_publishable_…`) | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| Secret key / `service_role` (chave `sb_secret_…`) | `SUPABASE_SERVICE_ROLE_KEY` |

- Chave antiga `anon` (JWT `eyJ…`) também funciona: use
  `NEXT_PUBLIC_SUPABASE_ANON_KEY=` no lugar da publishable.
- **A service_role key nunca vai para o cliente** — só em `.env.local`
  (server-side). O arquivo `.env.local` está no `.gitignore`.

## Passo 3 — Rodar as migrations e o seed (uma vez só)

No **SQL Editor** do Supabase, crie uma query nova, cole o conteúdo do arquivo e
clique em **Run** — nesta ordem:

1. `supabase/migrations/20261224000001_identidade.sql`
2. `supabase/migrations/20261224000002_catalogo.sql`
3. `supabase/migrations/20261224000003_politicas_admin_fase4.sql`
4. `supabase/migrations/20261224000004_checkout.sql`
5. `supabase/seed_catalogo_demo.sql` ← **dados de demonstração** (dev)
6. `supabase/seed_fretes_demo.sql` ← **tarifas de frete de exemplo** (dev; edite
   em *Fretes* no painel ou substitua pelas tarifas reais antes de vender)

Verificação: em **Table Editor**, `categories` deve ter 10 linhas, `products`
12 linhas e `shipping_rates` 3 linhas.

> As migrations são versionadas: cada arquivo roda uma única vez. Se algo falhar
> no meio, corrija e rode só o restante (ou recrie o projeto — é dev).

## Passo 4 — Configurar o ambiente local

```bash
cd cyber-store
cp .env.example .env.local
# edite .env.local e preencha as 3 variáveis do Passo 2
```

## Passo 5 — Testar o fluxo completo

```bash
npm run dev
```

1. Abra <http://localhost:3000/cadastro> — crie uma conta (nome, e-mail, senha ≥ 8).
2. **Confirmação de e-mail:** por padrão o Supabase envia um link de confirmação.
   - *Desenvolvimento:* em **Authentication → Providers → Email**, desative
     "Confirm email" — ou clique no link recebido.
3. Faça login em `/login` → você cai em `/conta` com nome, e-mail e botão de sair.
4. Proteção de rota: abra `/conta` em aba anônima → redireciona para `/login`.
5. O catálogo passa a ler do Postgres (`/`, `/produtos`, `/produtos/[slug]`).

Sem as variáveis no `.env.local`, tudo continua em modo demo — é assim que o
build de demonstração funciona.

## Passo 6 — Regenerar o seed (opcional)

Se os dados demo em `src/data/catalog.ts` mudarem:

```bash
npx --yes tsx scripts/generate-seed.ts > supabase/seed_catalogo_demo.sql
# rode o arquivo novo no SQL Editor
```

---

## Passo 7 — Tornar-se administrador (após criar a conta)

1. Crie sua conta normalmente (Passo 5).
2. No SQL Editor, rode (troque o e-mail pelo seu):

```sql
update public.user_roles
set role = 'admin'
where user_id = (select id from auth.users where email = 'seu@email.com');
```

3. Abra <http://localhost:3000/admin> — você verá o dashboard com números reais.

Papéis: `customer` (padrão) · `support` · `manager` (opera o painel) ·
`admin` (acesso total, inclusive Clientes). O painel é protegido por **duas
camadas**: checagem no servidor + RLS no banco — mesmo que alguém manipule o
frontend, o Postgres recusa escritas sem o papel certo.

---

## Segurança (já implementada — não desative)

- **RLS habilitado** em todas as tabelas; leitura pública só de categorias e
  produtos **ativos**; escrita exige papel `manager`/`admin`.
- Usuário novo recebe `profile` + papel `customer` por trigger no Auth.
- O proxy (`src/proxy.ts`) valida o JWT com `getClaims()` (assinatura verificada)
  em toda rota — nada é confiado só por estar no cookie.
- Senhas: armazenadas/apenas gerenciadas pelo Supabase Auth (nunca no nosso DB).

## Problemas comuns

| Sintoma | Causa e correção |
| --- | --- |
| API devolve `503 "Supabase não configurado"` | Falta `.env.local` com as variáveis (Passo 4). |
| Erro `Falha ao ler o catálogo do Supabase` | Migrations/seed não rodaram, ou URL errada (Passo 3). |
| Login devolve `E-mail ou senha incorretos` | Conta não criada ou e-mail não confirmado (Passo 5.2). |
| Aviso `Node.js 20 and below are deprecated` (@supabase) | Use **Node 22 LTS** (recomendado já desde a Fase 1). |
| Build falha ao consultar o catálogo | Configure o `.env.local` apenas com o banco acessível e seedado. |

## Próximas fases que usarão este banco

- **Fase 4:** painel administrativo (papéis `manager`/`admin` já existem).
- **Fase 5/6:** endereços (`addresses` pronta), pedidos, pagamentos — novas
  migrations serão adicionadas em `supabase/migrations/`.
- **Fase 7+:** fornecedores, logística, reviews (avaliações só de compras reais).

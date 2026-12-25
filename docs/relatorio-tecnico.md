# Relatório Técnico — Cyber Store (Fase 0: Análise)

Documento exigido pelo Cap. 26 antes de qualquer desenvolvimento. Geração: 2026-12-24.

## 1. Arquitetura proposta
Plataforma **monolítica modular full-stack** em Next.js 16 (App Router), onde UI e API
(Route Handlers) coexistem no mesmo deploy (Vercel). Camadas separadas:

- **Apresentação:** `app/`, `components/` (Server Components por padrão; Client Components só onde há interatividade).
- **Domínio/Serviços:** `services/` por contexto (products, orders, payments, suppliers, shipping, customers).
- **Dados:** PostgreSQL via Supabase, com **Row Level Security** e **exclusão lógica**.
- **Integrações:** `lib/mercadopago`, `lib/supabase`, `lib/security`, `services/suppliers/*` (padrão Supplier Adapter).
- **Validação:** **Zod no servidor para TODA operação**, especialmente financeira. O cliente nunca define preços, estados de pedido ou papéis.
- **Idempotência:** chaves de idempotência em webhooks/pagamentos para evitar duplicidade (Cap. 10).
- **Dropshipping:** adapters com fallback **manual** no admin quando não houver API autorizada (Cap. 7.2).

## 2. Estrutura de pastas
Seguida **exatamente** a árvore do Cap. 4. Grupos de rota `(store)`, `(auth)`, `admin`, `conta` e `api`.
Criada e versionada nesta Fase 1 (ver `README.md`).

## 3. Tecnologias
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Lucide React · React Hook Form · Zod · Supabase (Postgres + Auth + Storage + RLS) · Mercado Pago · Resend · Vitest · Playwright · ESLint · Prettier · Vercel · Cloudflare.

## 4. Dependências
Instaladas na Fase 1 (foundation): `next`, `react`, `react-dom`, `typescript`, `tailwindcss` + `@tailwindcss/turbopack`, `eslint` + `eslint-config-next`, `lucide-react`, `react-hook-form`, `@hookform/resolvers`, `zod`, `clsx`, `tailwind-merge`, `class-variance-authority`, `prettier` + `prettier-plugin-tailwindcss`, `vitest`.
**Pendentes (instaladas apenas na fase própria, após o owner fornecer credenciais):**
`@supabase/supabase-js` + `@supabase/ssr` (Fase 3), `mercadopago` (Fase 6), `resend` (Fase 8), `@playwright/test` (Fase 9/20). Nenhuma credencial real usada até lá.

## 5. Modelo de dados (Cap. 18)
Agrupamento:
- **Identidade/Acesso:** profiles, user_roles, addresses
- **Catálogo:** products, categories, product_images, product_variants
- **Fornecedores:** suppliers, supplier_products, supplier_integrations, supplier_order_events
- **Estoque:** inventory, inventory_movements
- **Compras:** carts, cart_items, orders, order_items
- **Pagamentos:** payments, payment_events, refunds
- **Logística:** shipments, tracking_events
- **Marketing:** coupons, coupon_redemptions, reviews, wishlists
- **Atendimento:** support_tickets, support_messages
- **Controle:** audit_logs, consent_records, notification_logs

Regras: PK/FK/índices/constraints, timestamps, RLS, exclusão lógica, **valores em centavos inteiros**, **snapshot de preço/produto no pedido**. Dados de demonstração separados dos de produção.

## 6. Plano de segurança (defesa em profundidade)
HTTPS · Cookies `Secure`/`HttpOnly`/`SameSite` · **CSP + Security Headers** (via `next.config`) · RLS no Postgres · Authz verificada **no servidor** · Sem CVV/cartão completo/senhas bancárias · Segredos só em server env · Rate limiting · Validação/sanitização Zod · Audit logs · MFA para admin · Testes de escalada de privilégio, manipulação de preço e webhook forjado (Cap. 12/20).

## 7. Plano de integrações (Cap. 19)
Mercado Pago (Pix, cartão, boleto, webhook, reembolso) · Supabase · Resend · Cloudflare · Vercel · Fornecedores (adapter manual → API autorizada) · Logística · WhatsApp Business (opcional) · GA/Meta Pixel (configuráveis). Cada uma com config, erro, log, timeout, controle de credencial. **Nada simulado** — onde faltar API, fluxo manual no admin.

## 8. Ordem de execução
Exatamente as **10 fases do Cap. 23**. Nesta entrega: **apenas Fase 1 (Fundação)**.

## 9. Configurações necessárias (ações do owner)
- Conta Supabase (URL + anon key + service role key) → `.env`.
- Conta Mercado Pago (sandbox first): public key, access token, webhook secret.
- Domínio + Cloudflare e Resend (domínio verificado).
- Repositório GitHub remoto (crio o repo local; o owner adiciona `origin` + secrets).
Tudo é preparado no código; nada funciona com dados fictícios como se fossem reais.

## 10. Riscos técnicos
1. **Memória do sandbox (1.9 GB):** build pode exigir `NODE_OPTIONS=--max-old-space-size`. Mitigado com fallback a smoke test em `next dev`.
2. **Tailwind v4** usa config CSS (`@theme`), diferente da v3 — ajustado.
3. **Zod v4 / React 19 / TS 5** : APIs atuais; código compatível com as versões instaladas.
4. **RLS correta** é crítica para não vazar dados entre clientes.
5. **Webhook do Mercado Pago** exige validação de assinatura.
6. **Sem credenciais reais:** integrações ficam atrás de interfaces até o owner fornecer dados.
7. **Escopo gigante:** execução estritamente em fases, sem declarar conclusão sem verificação.

---

# Relatório Técnico — Fase 2: Frontend

**Status:** ✅ Concluída e verificada (2026-12-24)
**Pré-requisito:** Fase 1 (commit `e315ca2`).

## A. Escopo entregue

- **Home completa:** hero on-brand, atalhos de categoria, 3 carrosséis (destaques, mais vendidos, lançamentos), selos de benefícios e newsletter (capaz de apenas validar — sem envio externo até a Fase 16).
- **Header:** logo, busca funcional (leva para `/produtos?q=…`), acesso à conta e badge de carrinho com contador.
- **Navegação por categorias** (barra persistente + página `/categorias`).
- **Catálogo `/produtos`:** busca, filtro por categoria/marca/ofertas, ordenação (relevância, menor/maior preço, novidades, nome), paginação (8/página), limpar filtros, estado vazio.
- **Página de produto `/produtos/[slug]`:** galeria, preço com destaque de desconto, seletor de variante, quantidade, estoque, CTA add-to-cart, specs técnicas, relacionados, **área de avaliações sem nenhuma avaliação fictícia** (Cap. 5.4).
- **Carrinho `/carrinho`:** ilha client com persistência (`localStorage`), subtotal, quantidade, remover, esvaziar, estado vazio.
- **Rodapé completo** + páginas honestas `/checkout` e `/conta` (stubs que apontam a fase real — sem botões inúteis).
- **Dados:** catálogo DEMO local (`src/data/catalog.ts`, 12 produtos/10 categorias) claramente marcado para substituição pelo Supabase na Fase 3. **Nenhuma avaliação, rastreio ou integração fictícia.**

## B. Arquivos criados/alterados

| Arquivo | Papel |
| --- | --- |
| `src/data/catalog.ts` | Catálogo DEMO + `searchAndFilter` (busca/filtros/ordenação/paginação) |
| `src/components/cart/cart-provider.tsx` | Store do carrinho via `useSyncExternalStore` + localStorage (sync entre abas) |
| `src/components/products/{product-card,product-image,price,add-to-cart-button,cart-item,variant-selector,product-gallery,product-purchase-panel,catalog-controls}.tsx` | Componentes de produto |
| `src/components/layout/{site-header,search-bar,cart-badge,category-nav,site-footer}.tsx` | Layout |
| `src/components/marketing/newsletter.tsx` | Newsletter (sem envio externo) |
| `src/app/(store)/page.tsx` | Home completa |
| `src/app/(store)/produtos/page.tsx` + `loading.tsx` + `[slug]/page.tsx` | Catálogo, skeleton de streaming, produto (SSG) |
| `src/app/(store)/{categorias,carrinho,checkout}/page.tsx`, `src/app/conta/page.tsx` | Páginas |
| `tests/unit/catalog.test.ts` | 17 testes do catálogo |

## C. Comandos e resultados

```bash
npx tsc --noEmit        # 0 erros
npm run lint            # 0 problemas
npm run test            # 23/23 (6 formatação + 17 catálogo)
NODE_OPTIONS=--max-old-space-size=1536 npx next build   # OK — 22 páginas estáticas
next start + smoke      # 200 em /, /produtos, /produtos/[slug] (12 SSG), /carrinho,
                        # /categorias, /checkout, /conta; 404 em rota inexistente;
                        # headers de segurança presentes; busca ?q=teclado retorna resultados
```

## D. Problemas encontrados e resolvidos

1. **TS2345 em `produtos/page.tsx`:** `CatalogFilters["ordem"]` inclui `undefined` (propriedade opcional) → corrigido com `NonNullable<>`.
2. **Lint `react-hooks/set-state-in-effect`:** `setState` síncrono em `useEffect` (leitura de localStorage) → reescrito como store externo com `useSyncExternalStore` (snapshot vazio no servidor = hidratação segura + sync entre abas via evento `storage`).
3. **Build Next 16 (Instant Navigations/Cache Components):** `await searchParams` fora de `<Suspense>` bloqueava a pré-renderização → `loading.tsx` no segmento (Partial Prerender: shell instantâneo + conteúdo dinâmico) e `generateStaticParams` para SSG dos 12 produtos. Doc consultada: `nextjs.org/docs/messages/blocking-prerender-runtime`.

## E. Dependências pendentes

- **Fase 3 (Supabase):** credenciais do owner (URL, anon key, service role) para substituir o catálogo DEMO; imagens reais dos produtos via Storage.
- **Fase 5/6:** checkout e pagamento reais (o carrinho local é insumo, servidor recalculará preços).
- **Fase 16:** envio real da newsletter (Resend) — hoje nenhum e-mail sai do navegador.
- **Avaliações:** apenas após compras reais (Fase 3+); nunca preenchidas manualmente.

## F. Observações

- Preços/skus do catálogo DEMO são **dados de desenvolvimento**, marcados como demo no próprio arquivo; serão substituídos por dados reais/importados na Fase 3.
- Git user/email segue placeholder (`Cyber Store` / `dev@cyberstore.com.br`) — ajustar antes de push real.

---

# Relatório Técnico — Fase 3: Banco e Autenticação (código)

**Status:** 🟡 Código entregue e verificado até o limite sem credenciais;
**validação ao vivo depende do owner** seguir `docs/supabase-setup.md`.

## A. Escopo entregue

- **Migrations SQL versionadas** (`supabase/migrations/`): identidade
  (profiles, user_roles, addresses, trigger `handle_new_user`, papéis
  customer/support/manager/admin) e catálogo (categories, products,
  product_images, product_variants, constraints de preço em centavos, exclusão
  lógica). **RLS em 100% das tabelas** com políticas de leitura pública apenas
  de itens ativos e escrita restrita a manager/admin.
- **Seed DEMO gerado programaticamente** (`supabase/seed_catalogo_demo.sql` a
  partir de `scripts/generate-seed.ts`) — marcado como dados de desenvolvimento.
- **Supabase SSR oficial** (`@supabase/ssr`): clientes browser/server + `proxy.ts`
  (Next 16 renomeou `middleware.ts` → `proxy.ts`) com refresh de sessão via
  `getClaims()` (assinatura JWT verificada — nunca `getSession()` no servidor).
- **APIs Route Handlers**: `POST /api/auth/{register,login,logout}` e
  `GET /api/auth/me`, com Zod no servidor e mensagens pt-BR.
- **Telas**: `/login` e `/cadastro` (RHF + Zod + zodResolver), `/conta` (painel
  com dados reais da sessão + logout; pedidos com estado vazio honesto).
  `/login` e `/cadastro` são bloqueadas para logados; `/conta` para anônimos.
- **Camada de dados** (`src/lib/data/catalog.ts`): lê categories/products do
  Postgres quando configurado; fallback DEMO quando não. Fonte atual é
  inspecionável (`getCatalogSource()`). Erro de consulta NUNCA cai para demo
  (mascaramento) — propaga mensagem explicativa.
- **Estado honesto sem credenciais**: telas mostram "não configurado" com
  ponteiro para o guia; APIs respondem 503. **Nada de login simulado.**

## B. Arquivos principais

`src/lib/supabase/{config,client,server,proxy}.ts` · `src/proxy.ts` ·
`src/lib/validations/auth.ts` · `src/lib/data/catalog.ts` ·
`src/app/api/auth/*` (4 rotas) · `src/app/(auth)/{login,cadastro}/*` ·
`src/app/conta/page.tsx` · `src/components/auth/*` (5) ·
`supabase/migrations/*.sql` (2) · `supabase/seed_catalogo_demo.sql` ·
`scripts/generate-seed.ts` · `tests/unit/{auth-validation,data-catalog}.test.ts` ·
`docs/supabase-setup.md` (guia do owner) · refactor de páginas p/ dados
assíncronos (home, produtos, [slug], categorias, footer, nav, controles).

## C. Comandos e resultados

```bash
npx tsc --noEmit        # 0 erros
npm run lint            # 0 problemas
npm run test            # 38/38 (6 formatação + 17 catálogo + 9 auth + 6 data-layer)
npx next build          # OK — 28 rotas; 4 APIs dinâmicas; Proxy registrado
next start + smoke      # 200 em /, /produtos, /[slug] (12 SSG), /login, /cadastro,
                        # /conta, /categorias, /carrinho, /checkout; 404 correto;
                        # APIs respondem 503 honesto sem Supabase; headers OK
```

## D. Problemas encontrados e resolvidos

1. **`@supabase/ssr@0.12.7` exige `supabase-js ≥ 2.110.5`** (docs) — instalado
   2.109.0 no install inicial → atualizado para **2.121.0**.
2. **`getClaims()` retorna `data` anulável** (`{claims,…} | null`) — 3 erros TS
   corrigidos com `data?.claims ?? null`.
3. **Join PostgREST tipado como array** pelo supabase-js sem tipos gerados do
   DB → cast via `unknown` para `ProductRow` (runtime é objeto to-one).
4. **Zod v4**: `.max()` não existe após `.pipe()` — e-mail reescrito como
   `z.string().trim().toLowerCase().pipe(z.email().max(254))` (testado).
5. **`CatalogFilters` não re-exportado** da camada de dados → adicionado.
6. **Next 16 (Cache Components)**: `/conta` lê `cookies()` → export
   `export const instant = false` (segment-config oficial confirmado em
   `get-page-static-info.js`) permite rota bloqueante sem quebrar o build.
7. **middleware → proxy**: convenção renomeada no Next 16; criado `src/proxy.ts`
   conforme doc oficial Supabase + Next.

## E. Limitações desta entrega (transparência)

- O caminho "Supabase configurado" (signup/login reais, leitura do banco,
  RLS em uso) **não pôde ser executado no sandbox** — sem credenciais. Ele está
  tipado, lintado, compilado e coberto por contratos de dados, mas a prova
  ao vivo acontece no Passo 5 do `docs/supabase-setup.md`, pelo owner.
- Até lá o app roda em modo demo com aviso visível (fonte `demo`).
- `Node 20` gera warning de depreciação do supabase-js — usar Node 22 LTS.

## F. Dependências pendentes

- **Owner:** criar projeto Supabase → rodar migrations/seed → preencher
  `.env.local` (Passos 1–5 do guia).
- Ainda sem tabelas: pedidos, pagamentos, fornecedores, logística, reviews
  (Fases 5–8) — novas migrations nas respectivas fases.
- E-mail transacional (Resend) para confirmação/notificações: Fase 8.

---

# Relatório Técnico — Fase 4: Painel Administrativo (código)

**Status:** 🟡 Código entregue e verificado até o limite sem credenciais;
validação ao vivo do CRUD real depende do owner (Fase 3 + Passo 7 do guia).

## A. Escopo entregue

- **Guarda de acesso em duas camadas**: RLS (papéis manager/admin nas
  migrations) + checagem de servidor (`authorizeAdmin`/`getAdminSession` em
  `src/lib/auth/admin.ts`) em layout, páginas e TODAS as APIs. Nenhuma rota
  admin fica desprotegida; sem Supabase o painel mostra aviso honesto.
- **Dashboard** com contagens REAIS do banco (produtos/ativos/sem estoque,
  categorias, clientes) e cards honestos apontando Fase 5/6 (pedidos) e 7
  (fornecedores) — zero dados inventados.
- **Produtos**: listagem com badges, criação, edição e exclusão LÓGICA.
  Formulário completo (RHF+Zod): preço em R$ → centavos no servidor via
  `parseBRLToCents`, SKU/slug, specs em JSON validado, flags de exibição.
- **Categorias**: listagem, criação, edição, exclusão bloqueada se houver
  produtos vinculados (409 explicativo).
- **Clientes**: leitura de perfis + papéis (dados mínimos, nota LGPD).
- **Pedidos/Fornecedores**: páginas com estado vazio honesto (tabelas criadas
  nas Fases 5 e 7 — nada de dados de demonstração).
- **Configurações**: status real do ambiente (host do Supabase, fonte do
  catálogo, papel da sessão) — nunca exibe segredos.
- **APIs Route Handlers** (`/api/admin/products`, `/api/admin/categories`,
  com `[id]`): Zod no servidor (`adminProductApiSchema`/`adminCategoryApiSchema`),
  mapeamento camelCase→snake_case, erros 400/401/403/404/409/503 em pt-BR,
  exclusão lógica (`deleted_at`).
- **Migration 0003**: amplia leitura de `profiles`/`user_roles` para manager
  (página Clientes) mantendo escrita restrita.

## B. Arquivos principais

`supabase/migrations/20261224000003_politicas_admin_fase4.sql` ·
`src/lib/auth/admin.ts` · `src/lib/data/admin.ts` ·
`src/app/api/admin/{products,categories}/…` (4 rotas) ·
`src/app/admin/` (layout + 11 páginas) ·
`src/components/admin/{admin-nav,product-form,category-form,api-delete-button}.tsx` ·
`src/lib/validations/product.ts` (+4 schemas admin) ·
`src/lib/utils` (+`parseBRLToCents`) ·
`tests/unit/admin-validation.test.ts` (15 testes).

## C. Comandos e resultados

```bash
npx tsc --noEmit        # 0 erros
npm run lint            # 0 problemas
npm run test            # 53/53 (17 catálogo + 15 admin + 9 auth + 6 data + 6 formatação)
npx next build          # OK — 41 rotas (11 admin + 8 APIs + 12 produtos SSG + loja)
next start + smoke      # 200 em todas as 9 páginas admin com aviso honesto;
                        # 4 APIs admin respondem 503 sem Supabase; loja 100% OK
```

## D. Problemas encontrados e resolvidos

1. **Insert/update com colunas erradas**: `...parsed.data` (camelCase) direto
   no Postgres (snake_case) → criado `toProductDbFields()` com mapeamento
   explícito (pegaria só em runtime — revisão antes do commit).
2. **Segmentos de página são pré-renderizados separadamente do layout** (Partial
   Prefetching): o guard só no `layout` não impediu `adminList*` de rodar no
   build → throw "Supabase não configurado". Corrigido com guard **no topo de
   cada página** que busca dados (padrão do `/conta`, que já funcionava).
3. **`export const instant = false`** adicionado a layout + 11 páginas admin:
   é o mecanismo oficial (validado em `get-page-static-info.js` e
   `instant-config.js: isPageAllowedToBlock`) para permitir rota bloqueante
   quando, COM credenciais, `cookies()`/fetch rodarem no build.
4. **Lint `react-hooks/refs`**: closures sobre `useRef` dentro de `register()`
   → trocado por `useState` (slug auto-sugerido).
5. **Tipos Zod×RHF**: `.optional().default()` quebra input/output do
   zodResolver → campos `description` obrigatórios no form (default `""`).
6. **`best_seller` vs `bestSeller`** em tabela admin (linha snake_case).

## E. Limitações desta entrega (transparência)

- CRUD real (insert/update/delete no Postgres) e guardas de papel com sessão
  viva não puderam ser executados no sandbox — sem credenciais. O caminho
  "sem Supabase" foi exercitado por completo (build + smoke + 503s).
- Fluxo ao vivo: guia do owner (`docs/supabase-setup.md` Passos 1–5 + novo
  Passo 7 para ganhar o papel `admin`).
- Tables de pedidos/fornecedores continuam ausentes (Fases 5–7) — as páginas
  admin são honestas quanto a isso.

## F. Dependências pendentes

- **Owner:** executar Passos 1–5 + Passo 7 do guia (Supabase + papel admin).
- Fase 5: tabelas `orders/order_items/cupons` + checkout reais.
- Fase 6: pagamentos Mercado Pago (credenciais).
- Fase 7–8: fornecedores/logística (tabelas + adapters).

---

# Fase 5 — Checkout e Pedidos (código)

## A. Escopo entregue

- **Migration 0004** (`supabase/migrations/20261224000004_checkout.sql`):
  tabelas `orders` (com snapshot de endereço), `order_items`, `coupons`,
  `coupon_redemptions`, `shipping_rates` — todas com RLS; `user_roles` ganhou
  `support` no enum de papéis (via alter type nesta migration).
- **Dinheiro 100% no servidor**, em funções SQL (`SECURITY DEFINER`):
  - `get_freight_info(cep, peso_g)` → tarifa da faixa de CEP
    (`base + ceil(kg) × por_kg`, mínimo 1 kg);
  - `validate_coupon(código, subtotal)` → percentual ≤100, fixo em centavos,
    pedido mínimo, expiração e limite de usos;
  - `quote_order(itens, cep, cupom)` → cotação **sem gravação** (relê produtos,
    estoque, frete e cupom do banco; o frontend nunca envia preços);
  - `create_order(...)` → transação única: valida endereço/estoque/cupom,
    recalcula tudo, baixa estoque com `for update`, grava pedido + itens
    (snapshot de nome/preço) e salva o endereço em `addresses`; falha =
    rollback total.
- **APIs**: `POST /api/checkout/quote` (cotação) e `POST /api/orders`
  (criação; exige sessão via `getClaims`). Handler só valida a forma (Zod) e
  mapeia erros; o resto é SQL.
- **Checkout real** `/checkout`: itens do carrinho → cotação server-side com
  debounce, endereço (RHF+Zod), CEP, cupom, resumo com frete/desconto visíveis
  **antes** de confirmar; pedido nasce `pending_payment` com aviso honesto de
  que o pagamento (Mercado Pago) é a Fase 6. Login obrigatório (página + proxy).
- **Pedidos do cliente**: `/conta/pedidos` (lista) e `/conta/pedidos/[número]`
  (detalhe com itens, endereço congelado, totais e aviso de pagamento
  pendente). RLS: cliente vê só os seus; staff vê todos.
- **Painel admin**: `/admin/pedidos` (lista real com cliente e status),
  `/admin/cupons` + `/admin/fretes` (CRUD criar/excluir) com formulários
  RHF+Zod (R$ → centavos no servidor); nav atualizada.
- **Seed de fretes DEMO** (`supabase/seed_fretes_demo.sql`): 3 faixas de CEP
  marcadas como exemplo — sem tarifa inventada em produção.
- **Testes de SQL reais**: harness `tests/sql/` executa as 4 migrations em
  **PGlite** (Postgres 19 em WASM, devDep) com stub do schema `auth`, RLS e
  papéis — valida triggers, políticas, frete, cupons, snapshot, rollback e
  baixa de estoque sem precisar de um Postgres externo.

## B. Arquivos principais

- `supabase/migrations/20261224000004_checkout.sql` · `supabase/seed_fretes_demo.sql`
- `src/lib/validations/sales.ts` (endereço/pedido/cupom/tarifa + parsers)
- `src/lib/data/orders.ts` · `src/lib/data/admin.ts` (+cupons/tarifas)
- `src/app/api/checkout/quote/route.ts` · `src/app/api/orders/route.ts`
- `src/app/api/admin/coupons/route.ts` + `[id]/route.ts`
- `src/app/api/admin/shipping-rates/route.ts` + `[id]/route.ts`
- `src/app/(store)/checkout/page.tsx` + `src/components/checkout/checkout-client.tsx`
- `src/app/conta/pedidos/page.tsx` + `[id]/page.tsx`
- `src/app/admin/{pedidos,cupons,cupons/novo,fretes,fretes/novo}/page.tsx`
- `src/components/admin/{coupon-form,rate-form}.tsx` · `admin-nav.tsx` (+Cupons/Fretes)
- `src/lib/supabase/proxy.ts` (+`/checkout` protegido)
- `tests/sql/checkout-sql.test.ts` (26 testes) · `tests/unit/sales-validation.test.ts` (24)

## C. Comandos e resultados

```bash
npx tsc --noEmit                 # 0 erros
npm run lint                      # 0 erros (4 warnings React Compiler × RHF watch)
npx vitest run                    # 103/103 (53 anteriores + 24 vendas + 26 SQL)
npm run build                     # OK — 51 rotas
next start -p 3100 + curl smoke   # páginas 200 com aviso honesto; APIs 503 "Supabase não configurado"
```

## D. Problemas encontrados e resolvidos

1. **Bug antigo (Fase 1) na migration 0001**: `has_role(target public.user_role)`
   era criada antes da tabela `user_roles` — funções `language sql` são
   validadas na criação e falhavam. Descoberto pelo harness PGlite (nunca foi
   executado ao vivo). Corrigido movendo a criação de `user_roles` para antes
   da função.
2. **Endereço no pedido**: decisão corrigida para congelar o endereço
   **dentro** do `orders` (snapshot) e ainda gravar em `addresses` p/ reuso.
3. PGlite `query()` sem genérico devolve `rows: unknown[]` → genéricos
   explícitos no harness.
4. `parseCouponForm`: validação de validade no futuro adicionada (teste
   pegou a lacuna).

## E. Limitações desta entrega (transparência)

- Sem projeto Supabase no sandbox: o caminho ao vivo (RPC `quote_order`/
  `create_order` contra PostgREST, RLS real, cotação no navegador) depende do
  owner rodar `docs/supabase-setup.md` (Passos 1–5 + 7, agora com as
  migrations 0003/0004 e os dois seeds).
- Cupons e tarifas: **criar/excluir** no painel; edição de linha usa o mesmo
  backend (DELETE + recriar) — PUT de edição fica para iterações futuras se
  necessário.
- `redeemed_count` só incrementa no pagamento confirmado (Fase 6); por isso a
  coluna existe desde já com contagem em 0.
- Frete é **tarifa por faixa de CEP + peso** (tabela `shipping_rates`), sem
  cotação de transportadora — transportadora/adapter é Fase 7–8.

## F. Dependências pendentes

- **Owner:** Passos 1–5 + 7 do guia, incluindo as migrations 0003/0004 e os
  seeds (catálogo + fretes) — depois, testar checkout ao vivo.
- **Fase 6:** Mercado Pago (credenciais), webhook e baixa do `redeemed_count`.
- Git com `Cyber Store` / `dev@cyberstore.com.br` (placeholder) — ajustar p/ dados reais antes do push.

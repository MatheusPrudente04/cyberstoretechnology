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

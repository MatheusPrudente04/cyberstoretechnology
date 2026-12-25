# Cronograma de Fases — Cap. 23

| Fase | Nome | Escopo | Status |
| --- | --- | --- | --- |
| 1 | Fundação | Ambiente, Next.js, TS, Tailwind, deps, pastas, identidade, env, docs, teste local, git | ✅ Concluída (commit `e315ca2`) |
| 2 | Frontend | Home, header, menu, categorias, catálogo, produto, carrinho, rodapé | ✅ Concluída (esta entrega) |
| 3 | Banco e Autenticação | Supabase, Postgres, migrations, RLS, cadastro, login, conta | 🟡 Código entregue; validação ao vivo via `docs/supabase-setup.md` (owner) |
| 4 | Painel Administrativo | Dashboard, produtos, categorias, fornecedores, pedidos, clientes, config | ⏳ Pendente |
| 5 | Checkout | Carrinho integrado, endereços, frete, cupons, validação de preços | ⏳ Pendente |
| 6 | Pagamentos | Mercado Pago, Pix, cartão, webhooks, reembolsos, reconciliação | ⏳ Pendente (requer credenciais) |
| 7 | Dropshipping | Fornecedores, associação, encaminhamento, API autorizada, estoque, falhas | ⏳ Pendente |
| 8 | Logística | Transportadoras, rastreamento, atualizações, notificações | ⏳ Pendente |
| 9 | Segurança | Revisão, testes de acesso, RLS, pagamentos, vulnerabilidades | ⏳ Pendente |
| 10 | Lançamento | Testes, homologação, domínio, deploy, monitoramento | ⏳ Pendente |

## O que foi entregue na Fase 1
- Ambiente verificado (Node 20.20.2, npm 10.8.2, Git 2.47.3, rede OK).
- Projeto Next.js 16 criado (`app-tw`, src-dir, alias `@/*`, ESLint, Tailwind v4).
- Dependências foundation instaladas (0 vulnerabilidades).
- Estrutura de pastas completa do Cap. 4 criada.
- Sistema de design: paleta em tokens (`globals.css`), `cn`, `formatBRL`, `toCents`, `slugify`.
- Componentes base reutilizáveis: Button, Card, Badge, Container.
- Header/Footer mínimos + home on-brand + stub de catálogo + 404.
- `next.config.ts` com security headers (CSP inicial).
- `.env.example` (placeholders), Prettier, Vitest + teste unitário.
- Documentação: README, relatorio-tecnico, arquitetura, fases, AGENTS.
- Repositório git local inicializado e commit realizado.

## O que foi entregue na Fase 2
- Home completa (hero, categorias, 3 seções de produtos, benefícios, newsletter).
- Header com busca funcional, badge de carrinho e navegação de categorias.
- Catálogo `/produtos`: busca, filtros (categoria/marca/ofertas), 5 ordenações, paginação e estado vazio.
- Página de produto SSG (`generateStaticParams`, 12 slugs): galeria, variante, quantidade, add-to-cart, specs, relacionados, área de avaliações **sem dados fictícios**.
- Carrinho persistente (`useSyncExternalStore` + localStorage, sync entre abas) e página `/carrinho`.
- Páginas `/categorias`, `/checkout` e `/conta` (stubs honestos apontando a fase real).
- Catálogo DEMO local em `src/data/catalog.ts` (substituído por Supabase na Fase 3).
- Verificação: typecheck 0 · lint 0 · testes 23/23 · build OK (22 páginas) · smoke test 200 em todas as rotas.

## O que foi entregue na Fase 3 (código)
- Migrations SQL: identidade (profiles/user_roles/addresses + trigger + RLS) e catálogo (categories/products/images/variants + RLS) em `supabase/migrations/`.
- Seed demo gerado por script (`scripts/generate-seed.ts` → `supabase/seed_catalogo_demo.sql`).
- Supabase SSR: clientes browser/server + `src/proxy.ts` (Next 16) com `getClaims()`.
- APIs: `/api/auth/register|login|logout|me` (Zod no servidor, pt-BR).
- Telas: `/login`, `/cadastro` (RHF+Zod) e `/conta` (painel real + logout).
- Camada de dados do catálogo: Supabase quando configurado, fallback demo marcado.
- Sem credenciais: estados honestos (aviso na tela, 503 na API) — nunca login simulado.
- Verificação: typecheck 0 · lint 0 · testes 38/38 · build 28 rotas · smoke OK.
- **Pendente (owner):** executar `docs/supabase-setup.md` p/ validação ao vivo.

## O que foi entregue na Fase 4 (código)
- Guarda admin em duas camadas: RLS (manager/admin) + `authorizeAdmin`/`getAdminSession` no servidor (layout, páginas e APIs).
- Dashboard com contagens reais + cards honestos (pedidos → Fase 5/6; fornecedores → Fase 7).
- CRUD completo de produtos (listar/criar/editar/excluir-lógico) e categorias (exclusão bloqueada com produtos vinculados).
- Formulários RHF+Zod: preço em R$ → centavos no servidor, specs JSON validado, slug automático.
- Página Clientes (perfis + papéis, nota LGPD) e Configurações (status do ambiente, sem segredos).
- Migration 0003 (leitura de perfis/papéis p/ manager) e 4 Route Handlers admin com Zod.
- Verificação: typecheck 0 · lint 0 · testes 53/53 · build 41 rotas · smoke OK.
- **Pendente (owner):** Passo 7 do guia (tornar-se admin) + validação ao vivo do CRUD.

## O que foi entregue na Fase 5 (código)
- Migration 0004: `orders` (com endereço congelado), `order_items`, `coupons`, `coupon_redemptions`, `shipping_rates` + RLS; seed de fretes DEMO (3 faixas).
- Dinheiro só no servidor: funções SQL `get_freight_info`, `validate_coupon`, `quote_order` (cotação sem gravação) e `create_order` (transação: valida, recalcula, baixa estoque, grava snapshot e endereço; rollback em falha).
- APIs `POST /api/checkout/quote` e `POST /api/orders` (sessão obrigatória na criação; Zod na forma, SQL no valor).
- Checkout real `/checkout` (login obrigatório via página + proxy): itens → cotação server-side, endereço, CEP, cupom, frete/desconto visíveis antes de confirmar; pedido nasce `pending_payment` com aviso do pagamento na Fase 6.
- Pedidos do cliente `/conta/pedidos` e `/conta/pedidos/[número]` (RLS: só os seus; staff vê todos).
- Painel: `/admin/pedidos` real, `/admin/cupons` e `/admin/fretes` (criar/excluir, RHF+Zod, R$→centavos no servidor), nav com Cupons e Fretes.
- Testes de SQL com PGlite (26) + validações de vendas (24) → **103/103**; build 51 rotas; smoke OK.
- Corrigido bug antigo da migration 0001 (`has_role` antes de `user_roles`) — só executável via harness local.
- **Pendente (owner):** rodar migrations 0003/0004 + seeds no Supabase e validar o checkout ao vivo.

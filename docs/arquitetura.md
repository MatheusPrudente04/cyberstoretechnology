# Arquitetura — Cyber Store

## Visão geral
Next.js 16 full-stack (App Router). Route Handlers em `src/app/api/*` para a API.
Server Components para leitura/SEO; Client Components apenas para interatividade
(formulários, carrinho, busca). Mutação de dados via Route Handlers + Zod no servidor.

## Camadas
```
Browser ──> app/(store) [UI, RSC] ──> services/* ──> lib/supabase (Postgres+RLS)
                    │                        │
                    └─> app/api/* [Route Handler, Zod] ─┘
Integrações: lib/mercadopago, services/suppliers (adapters), lib/security
```

## Modelo de dados (resumo — Cap. 18)
Todas as tabelas com `id`, `created_at`, `updated_at`, e `deleted_at` (exclusão lógica onde aplicável).
Valores monetários em **centavos inteiros** (`integer`). Snapshots de produto/preço congelados no pedido.

| Domínio | Tabelas principais |
| --- | --- |
| Identidade | profiles, user_roles, addresses |
| Catálogo | products, categories, product_images, product_variants |
| Fornecedores | suppliers, supplier_products, supplier_integrations, supplier_order_events |
| Estoque | inventory, inventory_movements |
| Compras | carts, cart_items, orders, order_items |
| Pagamentos | payments, payment_events, refunds |
| Logística | shipments, tracking_events |
| Marketing | coupons, coupon_redemptions, reviews, wishlists |
| Atendimento | support_tickets, support_messages |
| Controle | audit_logs, consent_records, notification_logs |

## Segurança
- RLS habilitada em todas as tabelas; políticas por papel (`customer`, `support`, `manager`, `admin`).
- Service-role key **apenas em server env**, nunca no bundle do cliente.
- CSP + security headers em `next.config.ts` (a endurecer na Fase 9).
- Validação Zod em toda entrada de API; preços/estados nunca vêm do cliente.
- Idempotência em webhooks/pagamentos.

## Integrações (padrão)
- **Mercado Pago:** Checkout Transparente oficial; webhook validado por assinatura; reembolsos e reconciliação.
- **Supabase:** Postgres + Auth + Storage; RLS; migrations versionadas.
- **Fornecedores:** `SupplierAdapter` com `getProductAvailability`, `getProductPrice`, `getProductVariants`, `submitOrder`, `getOrderStatus`, `getTracking`, `cancelOrder`. Fallback manual no admin.
- **Resend:** e-mails transacionais.
- **Logística / WhatsApp / GA / Meta Pixel:** configuráveis, com consentimento.

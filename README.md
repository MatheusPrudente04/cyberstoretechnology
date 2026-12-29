# Cyber Store

Plataforma própria de **e-commerce de eletrônicos com dropshipping** (Brasil, pt-BR, BRL).
Desenvolvimento conduzido em fases, conforme o `CONTRATO_CYBER_STORE.md`.

> **Status atual:** Fase 1 — Fundação (este repositório). Catálogo, checkout, pagamentos
> e painel administrativo são entregues nas fases seguintes (ver `docs/fases.md`).

## Stack (obrigatória — Cap. 3)

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React, React Hook Form, Zod.
- **Backend:** Route Handlers, serviços por domínio, validação Zod, erros padronizados, idempotência, logs estruturados.
- **Banco:** PostgreSQL + Supabase (Auth, Storage, RLS), migrations versionadas (Fase 3+).
- **Infra:** Vercel, Cloudflare, GitHub, Resend (Fases posteriores).
- **Qualidade:** ESLint, Prettier, Vitest, Playwright (Fases posteriores).

## Pré-requisitos

- Node.js **>= 20.9** (usado: v20.20.2)
- npm (usado: 10.8.2)
- Git

## Setup local

```bash
# 1. Instalar dependências
npm install

# 2. Variáveis de ambiente (apenas placeholders na Fase 1)
cp .env.example .env.local
# Edite .env.local com CREDENCIAIS REAIS quando as integrações forem implementadas.

# 3. Rodar em desenvolvimento
npm run dev
```

Acesse http://localhost:3000.

## Scripts

| Script | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Servir o build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificação de tipos (`tsc --noEmit`) |
| `npm run test` | Testes unitários (Vitest) |
| `npm run test:watch` | Vitest em modo watch |
| `npm run format` | Prettier (write) |
| `npm run format:check` | Prettier (check) |

## Estrutura (resumo — Cap. 4)

```
cyber-store/
  public/            imagens, banners, produtos, logo
  src/
    app/             (store) (auth) admin conta api
    components/      ui layout products cart checkout account admin
    lib/             supabase mercadopago security validations utils
    services/        products orders payments suppliers shipping customers
    types/ config/
  supabase/          migrations seed.sql config.toml
  tests/             unit integration e2e
```

## Regras não negociáveis (Cap. 24)

- Nunca armazenar CVV, cartão completo ou senhas bancárias.
- Nunca expor credenciais/segredos no cliente.
- Nunca confiar no frontend para validar preços, estados de pedido ou papéis.
- Nunca usar credenciais fictícias como se fossem reais.
- Nunca declarar tarefa concluída sem verificar a execução.
- Integrações só entram em produção após o owner fornecer credenciais reais e passar por sandbox.

## Próximas fases

Ver `docs/fases.md` e `docs/relatorio-tecnico.md`.

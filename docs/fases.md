# Cronograma de Fases — Cap. 23

| Fase | Nome | Escopo | Status |
| --- | --- | --- | --- |
| 1 | Fundação | Ambiente, Next.js, TS, Tailwind, deps, pastas, identidade, env, docs, teste local, git | ✅ Em execução (esta entrega) |
| 2 | Frontend | Home, header, menu, categorias, catálogo, produto, carrinho, rodapé | ⏳ Pendente |
| 3 | Banco e Autenticação | Supabase, Postgres, migrations, RLS, cadastro, login, conta | ⏳ Pendente (requer credenciais) |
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

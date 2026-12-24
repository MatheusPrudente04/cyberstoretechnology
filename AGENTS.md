# AGENTS.md — Cyber Store

Orientações para agentes de coding que trabalham neste repositório.

## Stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 (CSS-first via `@theme`) · Lucide React · React Hook Form · Zod · Supabase (Fase 3+) · Mercado Pago (Fase 6+).

## Princípios obrigatórios (CONTRATO Cap. 24)
1. Não entregar só protótipo visual; entregar funcionalidade real.
2. Não criar botões sem função.
3. Não usar pagamentos simulados em produção.
4. Não criar integrações fictícias.
5. Não armazenar cartões/CVV/senhas bancárias.
6. Não expor credenciais (a service-role do Supabase jamais vai ao cliente).
7. Não ignorar vulnerabilidades.
8. Não deixar rotas administrativas sem proteção.
9. Não confiar no cliente para validar operações financeiras (Zod no servidor).
10. Não usar dados fictícios como reais.
11. Não criar avaliações falsas.
12. Não inventar rastreamentos.
13. Não ignorar erros.
14. Não remover funcionalidades sem autorização.
15. Não alterar a arquitetura principal sem justificar.
16. Documentar integrações.
17. Código limpo e reutilizável.
18. Criar testes.
19. Consultar documentação oficial das versões usadas.
20. Preservar o padrão visual da Cyber Store.

## Fluxo de trabalho
- Trabalhar em fases (Cap. 23). A Fase 1 é Fundação; as demais vêm após autorização.
- Ao concluir uma fase: relatar o que foi feito, arquivos, comandos, testes e pendências.
- Validar com `npm run typecheck`, `npm run lint`, `npm run test` e `npm run build` antes de declarar concluído.
- Sempre consultar a versão instalada no `package.json` antes de usar APIs.

## Padrões de código
- Caminhos absolutos com alias `@/*` (tsconfig).
- UI reutilizável em `src/components/ui` (Button via `class-variance-authority`).
- Utilitários em `src/lib/utils` (`cn`, `formatBRL`, `toCents`, `slugify`).
- Valores monetários em **centavos inteiros**.
- Validação de entrada com Zod em `src/lib/validations`.
- Cores da marca via tokens Tailwind (`brand`, `brand-dark`, `brand-light`, `grafite`, `gray-light`) — definidos em `globals.css`.

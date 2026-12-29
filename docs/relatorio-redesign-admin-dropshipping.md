# Relatório técnico — Redesign visual, painel admin e importação dropshipping

Status: **PROPOSTA — aguardando autorização do owner** (mudança estrutural, Cap. 26).

## 1. Pedido do owner (resumo)

1. Botão "Voltar" em todas as telas, animado e interativo.
2. Barra de navegação mais interativa e animada, aparência de loja de eletrônicos.
3. Categorias com **foto de produto real** no fundo do botão, de acordo com o nome da categoria.
4. Logo nova (`public/brand/logo-cyberstore.jpeg`, já copiada) e paleta do site igual à da logo.
5. Fundo animado com componentes do **21st.dev** e **React Bits**.
6. **Painel admin protegido ao máximo**, login único de administrador, com controle total: produtos (adicionar/remover), vendidos, pedidos, etc.
7. **Dropshipping**: o admin cola o link do produto de uma loja fornecedora; o sistema puxa foto e informações; o cliente compra no site da Cyber Store; a entrega é feita pelo fornecedor (modelo tipo Wix Dropshipping).

## 2. Paleta extraída da logo (amostragem dos pixels)

| Papel | Cor sugerida | Origem na logo |
|---|---|---|
| Fundo escuro / grafite | `#000030` → `#050a1a` | fundo da logo |
| Azul primário (CTA) | `#0078f0` | "STORE" |
| Azul claro (hover/destaque) | `#00a8f0` | gradiente da marca |
| Ciano (neon/animação) | `#00d8f0` / `#00f0f0` | anel e barras |
| Branco prateado (texto) | `#f0f0f0` | "CYBER" |

Os tokens do Tailwind (`brand`, `grafite`, etc.) serão atualizados para estes valores, mantendo a estrutura atual.

## 3. Como cada item será feito

### 3.1 Botão "Voltar"
- Componente único `BackButton`: usa `router.back()`; se não houver histórico (abriu direto por link), vai para um destino seguro (ex.: `/`, `/produtos`, `/admin` conforme a área).
- Animação de seta com micro-interação (hover/press). Presente em todas as páginas internas.

### 3.2 Navbar
- Header fixo com efeito de vidro (blur), busca com ícone animado, ícones de conta/carrinho com contador animado, menu de categorias com indicador deslizante.
- Itens com sublinhado animado. Versão mobile em painel deslizante.
- Base: componentes de navegação do 21st.dev, adaptados à identidade visual (sem copiar layout sem licença verificada).

### 3.3 Categorias com foto
- Cada categoria mostra uma **foto de produto real** no fundo do card, escolhida pelo nome da categoria (ex.: "Fones de ouvido" → foto de um fone do catálogo).
- **Regra de dados:** a foto vem do produto importado (URL da imagem do fornecedor) ou do upload do admin. **Não usaremos imagens de banco de imagens nem fotos inventadas como se fossem produtos reais.** Enquanto não houver produto cadastrado na categoria, o card mostra um placeholder neutro com aviso "sem produto cadastrado".

### 3.4 Fundo animado
- Componentes de fundo do **React Bits** (ex.: grade/partículas/feixes em ciano e azul) e do **21st.dev**, com `prefers-reduced-motion` respeitado e custo de GPU baixo.
- Verificação de licença de cada componente antes de incluir (MIT/Apache ou equivalente). Componentes sem licença clara não serão usados.

### 3.5 Logo
- Substitui o logo atual em header, footer, favicon e metadados (OG image gerada a partir da logo).

### 3.6 Painel admin protegido
- **Login único:** sem cadastro público de admin. Um único usuário administrador, criado no Supabase Auth; o papel vem da tabela `user_roles` (já existente), nunca do frontend.
- **MFA (TOTP) obrigatório** para o admin (Supabase Auth MFA).
- Proteção em duas camadas (proxy + servidor em cada rota/API) — já existente, mantido.
- Limite de tentativas de login, sessão com expiração curta, cookies `httpOnly` / `secure` / `sameSite`.
- Log de auditoria: toda ação do admin (criar/remover produto, alterar preço, alterar pedido) registrada com data e usuário.
- CSP endurecida (sem `unsafe-inline` onde possível), headers de segurança no proxy.
- Nenhuma credencial no código; o login do admin é criado pelo owner no painel do Supabase.

Recursos do painel:
- **Produtos:** adicionar, editar, ativar/desativar, remover (soft delete), por link de importação ou manual.
- **Vendas:** total vendido por produto (contagem só de pedidos **pagos**), receita, pedidos por status.
- **Pedidos:** lista, detalhe, mudança de status, link de rastreio informado pelo fornecedor (nunca inventado).
- **Cupons e fretes:** já existentes (Fase 5).
- **Estoque:** visão do estoque por produto (quando o fornecedor informar).

### 3.7 Importação por link (dropshipping)

Cuidado técnico e legal: **extrair dados de páginas de terceiros pode violar os termos de uso** de lojas como AliExpress, Shopee, Amazon etc., e o HTML delas muda sem aviso. Por isso o plano é:

1. **Preferencial:** API oficial ou feed/afiliado do fornecedor, quando o owner tiver acesso (dados estruturados, estáveis e autorizados).
2. **Fallback assistido:** o sistema lê apenas metadados públicos da própria página (`og:title`, `og:image`, JSON-LD `Product`) para preencher o formulário; o admin **revisa e confirma** antes de publicar. Nada vai ao ar automaticamente.
3. **Manual:** nome, descrição, fotos (upload), preço de custo, preço de venda, peso, link do fornecedor.

Em todos os casos:
- Preço de venda é definido pelo admin (margem), validado no servidor.
- Fotos são baixadas e armazenadas no Supabase Storage (ou referenciadas com domínio validado), nunca hotlink arbitrário.
- Se a importação falhar, o sistema informa o erro; não preenche dados falsos.
- **Sem avaliações falsas e sem rastreamentos inventados** (regras do contrato).

Pergunta ao owner: qual(is) loja(s) fornecedora(s) pretende usar, e se tem acesso a API/afiliado/feed. Isso define o caminho 1 ou 2.

### 3.8 Vendas e pagamento (dependência)
- "Quantos já vendidos" só conta pedidos com pagamento confirmado. **Depende da Fase 6 (Mercado Pago + webhook).** Até lá, os números aparecem zerados com aviso — sem dados simulados.

## 4. Riscos e limites (transparência)

- Importação automática de sites de terceiros é frágil e pode ser bloqueada; por isso o fluxo tem revisão humana.
- Fotos de produto: precisam ser de direito de uso. Fotos de fornecedor são responsabilidade do owner verificar.
- O visual com componentes externos aumenta o peso da página; medirei com build e Lighthouse antes de fechar.
- Animações respeitam `prefers-reduced-motion`.
- Esta entrega sozinha não ativa pagamentos reais (Fase 6) nem o login ao vivo (depende do Supabase do owner).

## 5. Ordem de execução proposta

1. **Marca:** logo, paleta, tokens, favicon/OG.
2. **Navegação e voltar:** BackButton, navbar animada.
3. **Home:** categorias com foto, fundo animado.
4. **Painel admin:** MFA, login único, auditoria, produtos (manual + import assistido), vendas.
5. **Testes:** unitários (importação/validação), SQL (auditoria/RLS), e2e de navegação; tsc, lint, build, smoke.
6. **Commit** e relatório final.

## 6. Decisões que preciso do owner

Ver perguntas enviadas em seguida (importação, MFA, escopo das animações e fotos de categoria).

/**
 * Configuração central da marca Cyber Store (Cap. 2).
 * Mantém nome, slogan, navegação e categorias em um único lugar.
 */
export const siteConfig = {
  name: "Cyber Store",
  slogan: "Tecnologia que conecta você.",
  description:
    "Loja virtual de eletrônicos com dropshipping. Fones, áudio, acessórios, " +
    "informática, periféricos gamer e casa inteligente.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "pt-BR",
  currency: "BRL",
  contactEmail: "contato@cyberstore.com.br",
  social: {
    instagram: "https://instagram.com/",
    whatsapp: "https://wa.me/",
  },
  nav: [
    { label: "Início", href: "/" },
    { label: "Produtos", href: "/produtos" },
    { label: "Categorias", href: "/categorias" },
    { label: "Ofertas", href: "/produtos?ofertas=1" },
    { label: "Minha conta", href: "/conta" },
  ],
  /** Categorias iniciais (Cap. 5.2). */
  categories: [
    "Fones de ouvido",
    "Áudio e caixas de som",
    "Acessórios para celular",
    "Informática",
    "Periféricos gamer",
    "Smartwatches",
    "Casa inteligente",
    "Cabos e carregadores",
    "Armazenamento",
    "Outros eletrônicos",
  ],
} as const;

export type SiteConfig = typeof siteConfig;

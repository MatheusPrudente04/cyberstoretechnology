/**
 * CATÁLOGO DE DEMONSTRAÇÃO (Fase 2 — Frontend).
 *
 * AVISO: estes dados são fictícios e servem APENAS para desenvolver a UI.
 * Na Fase 3 (Banco e Autenticação) este arquivo será substituído por
 * consultas reais ao PostgreSQL/Supabase. NÃO há avaliações fictícias.
 */

export interface DemoCategory {
  slug: string;
  name: string;
  description: string;
}

export interface DemoProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  compareAtCents?: number;
  costCents?: number;
  brand: string;
  categorySlug: string;
  sku: string;
  stock: number;
  weightG: number;
  specs: Record<string, string>;
  warrantyMonths: number;
  supplier: string;
  active: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  isNew?: boolean;
  createdAt: string;
  variants?: { name: string; values: string[] }[];
}

export const categories: DemoCategory[] = [
  { slug: "fones-de-ouvido", name: "Fones de ouvido", description: "Headphones over-ear, in-ear e sem fio." },
  { slug: "audio-caixas", name: "Áudio e caixas de som", description: "Caixas portáteis, bluetooth e home theater." },
  { slug: "acessorios-celular", name: "Acessórios para celular", description: "Capas, películas e suportes." },
  { slug: "informatica", name: "Informática", description: "Teclados, mouses e periféricos de escritório." },
  { slug: "perifericos-gamer", name: "Periféricos gamer", description: "Mouse, teclado e headset para jogos." },
  { slug: "smartwatches", name: "Smartwatches", description: "Relógios inteligentes e fitness." },
  { slug: "casa-inteligente", name: "Casa inteligente", description: "Automação, lâmpadas e sensores Wi-Fi." },
  { slug: "cabos-carregadores", name: "Cabos e carregadores", description: "USB-C, carregadores rápidos e cabos." },
  { slug: "armazenamento", name: "Armazenamento", description: "SSDs, cartões e HDDs." },
  { slug: "outros-eletronicos", name: "Outros eletrônicos", description: "Webcams, acessórios diversos." },
];

export const products: DemoProduct[] = [
  {
    id: "p-001",
    slug: "fone-bluetooth-pro-x",
    name: "Fone Bluetooth Pro X",
    description:
      "Headphone over-ear com cancelamento de ruído ativo, 40h de bateria e áudio equilibrado para música e chamadas.",
    priceCents: 39990,
    compareAtCents: 49990,
    costCents: 24000,
    brand: "AudioTech",
    categorySlug: "fones-de-ouvido",
    sku: "AT-FONE-PROX",
    stock: 32,
    weightG: 280,
    specs: { Conectividade: "Bluetooth 5.3", Bateria: "40h", "Cancelamento": "Ativo (ANC)", Driver: "40mm" },
    warrantyMonths: 12,
    supplier: "Demo Supplier",
    active: true,
    featured: true,
    bestSeller: true,
    createdAt: "2026-09-10",
    variants: [{ name: "Cor", values: ["Preto", "Branco"] }],
  },
  {
    id: "p-002",
    slug: "headset-gamer-rgb-nexus",
    name: "Headset Gamer RGB Nexus",
    description: "Headset 7.1 com microfone removível, iluminação RGB e almofadas memory foam.",
    priceCents: 28990,
    costCents: 17000,
    brand: "Nexus",
    categorySlug: "perifericos-gamer",
    sku: "NX-HS-RGB",
    stock: 18,
    weightG: 340,
    specs: { "Áudio": "7.1 Virtual", Microfone: "Removível", RGB: "Sim", Conector: "USB" },
    warrantyMonths: 6,
    supplier: "Demo Supplier",
    active: true,
    bestSeller: true,
    createdAt: "2026-10-02",
  },
  {
    id: "p-003",
    slug: "caixa-som-portatil-boost",
    name: "Caixa de Som Portátil Boost",
    description: "Caixa bluetooth à prova d'água, 20W e 14h de reprodução para uso externo.",
    priceCents: 21990,
    compareAtCents: 25990,
    costCents: 13000,
    brand: "AudioTech",
    categorySlug: "audio-caixas",
    sku: "AT-BOOST-20",
    stock: 25,
    weightG: 520,
    specs: { Potência: "20W", Bateria: "14h", Resistência: "IPX6", Conectividade: "Bluetooth 5.2" },
    warrantyMonths: 12,
    supplier: "Demo Supplier",
    active: true,
    featured: true,
    createdAt: "2026-08-21",
  },
  {
    id: "p-004",
    slug: "carregador-turbo-65w-voltmax",
    name: "Carregador Turbo 65W",
    description: "Carregador compacto GaN com 2 portas USB-C e 1 USB-A para notebooks e celulares.",
    priceCents: 14990,
    costCents: 8000,
    brand: "VoltMax",
    categorySlug: "cabos-carregadores",
    sku: "VM-CHA-65",
    stock: 60,
    weightG: 110,
    specs: { Tecnologia: "GaN", Saída: "65W", Portas: "2x USB-C, 1x USB-A" },
    warrantyMonths: 12,
    supplier: "Demo Supplier",
    active: true,
    isNew: true,
    createdAt: "2026-11-15",
  },
  {
    id: "p-005",
    slug: "cabo-usb-c-2m-voltmax",
    name: "Cabo USB-C 2m",
    description: "Cabo com malha de nylon, suporte a 100W e dados de alta velocidade.",
    priceCents: 4990,
    costCents: 2200,
    brand: "VoltMax",
    categorySlug: "cabos-carregadores",
    sku: "VM-CAB-2M",
    stock: 120,
    weightG: 60,
    specs: { Comprimento: "2m", Potência: "100W", Revestimento: "Nylon" },
    warrantyMonths: 6,
    supplier: "Demo Supplier",
    active: true,
    createdAt: "2026-07-30",
  },
  {
    id: "p-006",
    slug: "mousepad-xl-nexus",
    name: "Mousepad XL Nexus",
    description: "Tapete de mouse estendido 900x400mm com superfície lisa e base antiderrapante.",
    priceCents: 8990,
    costCents: 4000,
    brand: "Nexus",
    categorySlug: "perifericos-gamer",
    sku: "NX-MP-XL",
    stock: 40,
    weightG: 450,
    specs: { Dimensões: "900x400mm", Base: "Antiderrapante", Espessura: "4mm" },
    warrantyMonths: 3,
    supplier: "Demo Supplier",
    active: true,
    createdAt: "2026-09-18",
  },
  {
    id: "p-007",
    slug: "smartwatch-fit-2-pulse",
    name: "Smartwatch Fit 2",
    description: "Relógio inteligente com monitor de batimentos, SpO2, GPS e 7 dias de bateria.",
    priceCents: 34990,
    compareAtCents: 39990,
    costCents: 21000,
    brand: "Pulse",
    categorySlug: "smartwatches",
    sku: "PL-SW-FIT2",
    stock: 22,
    weightG: 38,
    specs: { Tela: "1.8'' AMOLED", Sensores: "Batimentos, SpO2", GPS: "Sim", Bateria: "7 dias" },
    warrantyMonths: 12,
    supplier: "Demo Supplier",
    active: true,
    featured: true,
    isNew: true,
    createdAt: "2026-11-28",
  },
  {
    id: "p-008",
    slug: "teclado-mecanico-pro-computex",
    name: "Teclado Mecânico Pro",
    description: "Teclado mecânico compacto 75%, switch linear, retroiluminação e conexão USB-C.",
    priceCents: 26990,
    costCents: 15000,
    brand: "ComputeX",
    categorySlug: "informatica",
    sku: "CX-KB-PRO",
    stock: 30,
    weightG: 720,
    specs: { Layout: "75%", Switch: "Linear", "Iluminação": "RGB", Conector: "USB-C" },
    warrantyMonths: 12,
    supplier: "Demo Supplier",
    active: true,
    bestSeller: true,
    createdAt: "2026-10-20",
  },
  {
    id: "p-009",
    slug: "capa-premium-shellcase",
    name: "Capa Premium",
    description: "Capa rígida com bordas elevadas e acabamento emborrachado antideslizante.",
    priceCents: 3990,
    costCents: 1800,
    brand: "ShellCase",
    categorySlug: "acessorios-celular",
    sku: "SC-CAP-PRE",
    stock: 90,
    weightG: 45,
    specs: { Material: "Policarbonato", Proteção: "Bordas elevadas", Acabamento: "Emborrachado" },
    warrantyMonths: 3,
    supplier: "Demo Supplier",
    active: true,
    createdAt: "2026-06-12",
  },
  {
    id: "p-010",
    slug: "lampada-smart-wifi-lumi",
    name: "Lâmpada Smart Wi-Fi",
    description: "Lâmpada RGB 9W com controle por app e assistentes de voz, 16 milhões de cores.",
    priceCents: 5990,
    costCents: 2800,
    brand: "Lumi",
    categorySlug: "casa-inteligente",
    sku: "LM-BULB-RGB",
    stock: 50,
    weightG: 80,
    specs: { Potência: "9W", Cores: "16M", Controle: "App / Voz", "Wi-Fi": "2.4GHz" },
    warrantyMonths: 12,
    supplier: "Demo Supplier",
    active: true,
    isNew: true,
    createdAt: "2026-11-05",
  },
  {
    id: "p-011",
    slug: "ssd-nvme-1tb-storemax",
    name: "SSD NVMe 1TB",
    description: "SSD M.2 2280 com leitura de 3500MB/s, ideal para notebooks e desktops.",
    priceCents: 42990,
    compareAtCents: 47990,
    costCents: 26000,
    brand: "StoreMax",
    categorySlug: "armazenamento",
    sku: "SM-SSD-1T",
    stock: 28,
    weightG: 8,
    specs: { Interface: "NVMe PCIe", Leitura: "3500MB/s", Formato: "M.2 2280", Capacidade: "1TB" },
    warrantyMonths: 60,
    supplier: "Demo Supplier",
    active: true,
    featured: true,
    createdAt: "2026-09-01",
  },
  {
    id: "p-012",
    slug: "webcam-4k-visioncam",
    name: "Webcam 4K VisionCam",
    description: "Webcam 4K com autofoco, microfone estéreo e montagem universal.",
    priceCents: 31990,
    costCents: 19000,
    brand: "VisionCam",
    categorySlug: "outros-eletronicos",
    sku: "VC-WC-4K",
    stock: 16,
    weightG: 150,
    specs: { Resolução: "4K", Foco: "Automático", Microfone: "Estéreo", Conexão: "USB 2.0" },
    warrantyMonths: 12,
    supplier: "Demo Supplier",
    active: true,
    createdAt: "2026-10-11",
  },
];

// ---- Consultas (substituídas por DB na Fase 3) ----

export function getCategories() {
  return categories;
}

export function getCategoryBySlug(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getBrands() {
  return Array.from(new Set(products.map((p) => p.brand))).sort();
}

export function getProductBySlug(slug: string) {
  return products.find((p) => p.slug === slug && p.active);
}

export function getFeatured(limit = 4) {
  return products.filter((p) => p.featured && p.active).slice(0, limit);
}

export function getBestSellers(limit = 4) {
  return products.filter((p) => p.bestSeller && p.active).slice(0, limit);
}

export function getNewArrivals(limit = 4) {
  return [...products]
    .filter((p) => p.active)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export function getRelated(slug: string, limit = 4) {
  const product = getProductBySlug(slug);
  if (!product) return [];
  return products
    .filter((p) => p.active && p.categorySlug === product.categorySlug && p.slug !== slug)
    .slice(0, limit);
}

export interface CatalogFilters {
  q?: string;
  categoria?: string;
  marca?: string;
  ordem?: "relevancia" | "menor-preco" | "maior-preco" | "novidades" | "nome";
  ofertas?: boolean;
  precoMin?: number;
  precoMax?: number;
  page?: number;
}

const PAGE_SIZE = 8;

/** Filtra/ordena/pagina uma lista arbitrária de produtos (puro — testável). */
export function filterProducts(all: DemoProduct[], filters: CatalogFilters) {
  const { q, categoria, marca, ordem = "relevancia", ofertas, precoMin, precoMax, page = 1 } = filters;
  let result = all.filter((p) => p.active);

  if (q) {
    const term = q.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term),
    );
  }
  if (categoria) result = result.filter((p) => p.categorySlug === categoria);
  if (marca) result = result.filter((p) => p.brand === marca);
  if (ofertas) result = result.filter((p) => typeof p.compareAtCents === "number" && p.compareAtCents > p.priceCents);
  if (typeof precoMin === "number") result = result.filter((p) => p.priceCents >= precoMin);
  if (typeof precoMax === "number") result = result.filter((p) => p.priceCents <= precoMax);

  switch (ordem) {
    case "menor-preco":
      result = [...result].sort((a, b) => a.priceCents - b.priceCents);
      break;
    case "maior-preco":
      result = [...result].sort((a, b) => b.priceCents - a.priceCents);
      break;
    case "novidades":
      result = [...result].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case "nome":
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      result = [...result].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }

  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const items = result.slice(start, start + PAGE_SIZE);

  return { items, total, totalPages, page: safePage, pageSize: PAGE_SIZE };
}

/** Variante demo: aplica os filtros sobre a lista local (usado nos testes). */
export function searchAndFilter(filters: CatalogFilters) {
  return filterProducts(products, filters);
}

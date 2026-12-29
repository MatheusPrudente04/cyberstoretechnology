import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, requireSupabaseConfig } from "@/lib/supabase/config";
import {
  categories as demoCategories,
  products as demoProducts,
  filterProducts,
  type CatalogFilters,
  type DemoCategory,
  type DemoProduct,
} from "@/data/catalog";

/**
 * Camada de dados do catálogo (Fase 3).
 *
 * - Com Supabase configurado: lê categories/products/variants do Postgres
 *   (RLS garante apenas produtos ativos) — fonte da verdade.
 * - Sem Supabase: fallback DEMO claramente identificado (fonte "demo").
 *   O fallback NÃO se dispara em caso de erro de consulta: erro do banco
 *   propaga mensagem explicativa (nunca mascarar dados reais com demo).
 *
 * `"use cache"`: com Cache Components (Next 16), permite a pré-renderização
 * mesmo havendo fetch ao Supabase no build. Na Fase 4 (admin) serão adicionadas
 * invalidações por tag quando um produto for alterado.
 */

export type { CatalogFilters };

type CatalogSource = "supabase" | "demo";

type CatalogData = {
  products: DemoProduct[];
  categories: DemoCategory[];
  source: CatalogSource;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  brand: string;
  sku: string;
  price_cents: number;
  cost_cents: number | null;
  compare_at_cents: number | null;
  stock: number;
  weight_g: number;
  warranty_months: number;
  specs: Record<string, string> | null;
  supplier_ref: string | null;
  active: boolean;
  featured: boolean;
  best_seller: boolean;
  created_at: string;
  category: { slug: string } | null;
  variants: { option_name: string; option_value: string }[] | null;
};

async function loadCatalog(): Promise<CatalogData> {
  "use cache";

  if (!isSupabaseConfigured()) {
    return { products: demoProducts, categories: demoCategories, source: "demo" };
  }

  const { url, publishableKey } = requireSupabaseConfig();
  const sb = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const [catsRes, prodsRes] = await Promise.all([
    sb
      .from("categories")
      .select("slug, name, description, position")
      .eq("active", true)
      .is("deleted_at", null)
      .order("position"),
    sb
      .from("products")
      .select(
        "id, slug, name, description, brand, sku, price_cents, cost_cents, compare_at_cents, stock, weight_g, warranty_months, specs, supplier_ref, active, featured, best_seller, created_at, category:categories!inner(slug), variants:product_variants(option_name, option_value)",
      )
      .eq("active", true)
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
  ]);

  if (catsRes.error || prodsRes.error) {
    const detail = catsRes.error?.message ?? prodsRes.error?.message ?? "erro desconhecido";
    throw new Error(
      `Falha ao ler o catálogo do Supabase: ${detail}. ` +
        "Confirme que as migrations 0001/0002 e o seed foram executados (docs/supabase-setup.md).",
    );
  }

  const categories: DemoCategory[] = (catsRes.data ?? []).map((c) => ({
    slug: c.slug,
    name: c.name,
    description: c.description ?? "",
  }));

  // PostgREST devolve to-one join como objeto; o inferidor do supabase-js sem
  // tipos gerados do DB infere array — por isso o cast via unknown.
  const products: DemoProduct[] = (prodsRes.data ?? []).map((raw) => {
    const r = raw as unknown as ProductRow;
    const variantMap = new Map<string, Set<string>>();
    for (const v of r.variants ?? []) {
      if (!variantMap.has(v.option_name)) variantMap.set(v.option_name, new Set());
      variantMap.get(v.option_name)?.add(v.option_value);
    }
    const variants = Array.from(variantMap, ([name, values]) => ({
      name,
      values: Array.from(values),
    }));

    return {
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description ?? "",
      priceCents: r.price_cents,
      compareAtCents: r.compare_at_cents ?? undefined,
      costCents: r.cost_cents ?? undefined,
      brand: r.brand,
      categorySlug: r.category?.slug ?? "",
      sku: r.sku,
      stock: r.stock,
      weightG: r.weight_g,
      specs: r.specs ?? {},
      warrantyMonths: r.warranty_months,
      supplier: r.supplier_ref ?? "—",
      active: r.active,
      featured: r.featured,
      bestSeller: r.best_seller,
      createdAt: r.created_at.slice(0, 10),
      ...(variants.length > 0 ? { variants } : {}),
    };
  });

  return { products, categories, source: "supabase" };
}

/** Fonte dos dados em uso — útil para exibir aviso honesto na UI. */
export async function getCatalogSource(): Promise<CatalogSource> {
  return (await loadCatalog()).source;
}

export const getCategories = cache(
  async (): Promise<DemoCategory[]> => (await loadCatalog()).categories,
);

export const getCategoryBySlug = cache(
  async (slug: string): Promise<DemoCategory | undefined> =>
    (await loadCatalog()).categories.find((c) => c.slug === slug),
);

export const getBrands = cache(
  async (): Promise<string[]> =>
    Array.from(new Set((await loadCatalog()).products.map((p) => p.brand))).sort(),
);

export const getProductBySlug = cache(
  async (slug: string): Promise<DemoProduct | undefined> =>
    (await loadCatalog()).products.find((p) => p.slug === slug && p.active),
);

export const getAllSlugs = cache(
  async (): Promise<string[]> => (await loadCatalog()).products.map((p) => p.slug),
);

export const getFeatured = cache(
  async (limit = 4): Promise<DemoProduct[]> =>
    (await loadCatalog()).products.filter((p) => p.featured && p.active).slice(0, limit),
);

export const getBestSellers = cache(
  async (limit = 4): Promise<DemoProduct[]> =>
    (await loadCatalog()).products.filter((p) => p.bestSeller && p.active).slice(0, limit),
);

export const getNewArrivals = cache(
  async (limit = 4): Promise<DemoProduct[]> =>
    (await loadCatalog())
      .products.filter((p) => p.active)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit),
);

export const getRelated = cache(
  async (slug: string, limit = 4): Promise<DemoProduct[]> => {
    const data = await loadCatalog();
    const product = data.products.find((p) => p.slug === slug && p.active);
    if (!product) return [];
    return data.products
      .filter(
        (p) => p.active && p.categorySlug === product.categorySlug && p.slug !== slug,
      )
      .slice(0, limit);
  },
);

export async function searchAndFilter(filters: CatalogFilters) {
  return filterProducts((await loadCatalog()).products, filters);
}

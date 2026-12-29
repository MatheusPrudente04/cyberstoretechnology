import { createClient } from "@/lib/supabase/server";

/**
 * Leituras do painel admin (Fase 4).
 * Todas usam a SESSÃO do usuário → o RLS do Postgres é a fonte de autoridade;
 * o resultado é exatamente o que o papel manager/admin pode ver.
 */

async function sb() {
  return createClient();
}

function throwIf(error: { message: string } | null, context: string): void {
  if (error) {
    throw new Error(`Falha ao ler dados do admin (${context}): ${error.message}`);
  }
}

export type AdminProductListItem = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  sku: string;
  price_cents: number;
  compare_at_cents: number | null;
  stock: number;
  active: boolean;
  featured: boolean;
  best_seller: boolean;
  created_at: string;
  category: { id: string; slug: string; name: string } | null;
};

export async function adminListProducts(): Promise<AdminProductListItem[]> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name, brand, sku, price_cents, compare_at_cents, stock, active, featured, best_seller, created_at, category:categories(id, slug, name)",
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  throwIf(error, "produtos");
  return (data ?? []) as unknown as AdminProductListItem[];
}

export type AdminProductDetail = AdminProductListItem & {
  description: string;
  cost_cents: number | null;
  weight_g: number;
  warranty_months: number;
  specs: Record<string, string>;
};

export async function adminGetProduct(id: string): Promise<AdminProductDetail | null> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name, brand, sku, price_cents, compare_at_cents, cost_cents, stock, weight_g, warranty_months, specs, active, featured, best_seller, created_at, description, category:categories(id, slug, name)",
    )
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  throwIf(error, "produto");
  return (data as unknown as AdminProductDetail | null) ?? null;
}

export type AdminCategoryListItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  position: number;
  active: boolean;
};

export async function adminListCategories(): Promise<AdminCategoryListItem[]> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, description, position, active")
    .is("deleted_at", null)
    .order("position");
  throwIf(error, "categorias");
  return (data ?? []) as AdminCategoryListItem[];
}

export async function adminGetCategory(id: string): Promise<AdminCategoryListItem | null> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, description, position, active")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  throwIf(error, "categoria");
  return (data as AdminCategoryListItem | null) ?? null;
}

export type AdminCustomer = {
  id: string;
  name: string | null;
  email: string;
  created_at: string;
  role: string | null;
};

export async function adminListCustomers(): Promise<AdminCustomer[]> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, email, created_at, role:user_roles(role)")
    .order("created_at", { ascending: false });
  throwIf(error, "clientes");

  return ((data ?? []) as unknown as Array<{
    id: string;
    name: string | null;
    email: string;
    created_at: string;
    role: { role: string } | null;
  }>).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    created_at: row.created_at,
    role: row.role?.role ?? null,
  }));
}

export type AdminCoupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  min_order_cents: number | null;
  max_redemptions: number | null;
  redeemed_count: number;
  expires_at: string | null;
  active: boolean;
  created_at: string;
};

export async function adminListCoupons(): Promise<AdminCoupon[]> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("coupons")
    .select(
      "id, code, type, value, min_order_cents, max_redemptions, redeemed_count, expires_at, active, created_at",
    )
    .order("created_at", { ascending: false });
  throwIf(error, "cupons");
  return (data ?? []) as unknown as AdminCoupon[];
}

export type AdminShippingRate = {
  id: string;
  cep_start: string;
  cep_end: string;
  base_cents: number;
  per_kg_cents: number;
  estimated_days: number | null;
  active: boolean;
  created_at: string;
};

export async function adminListShippingRates(): Promise<AdminShippingRate[]> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("shipping_rates")
    .select("id, cep_start, cep_end, base_cents, per_kg_cents, estimated_days, active, created_at")
    .order("cep_start", { ascending: true });
  throwIf(error, "tarifas");
  return (data ?? []) as unknown as AdminShippingRate[];
}

/** Mapeia o payload validado (camelCase) para as colunas do Postgres (snake_case). */
export function toProductDbFields(p: {
  name: string;
  slug: string;
  description: string;
  brand: string;
  sku: string;
  categoryId: string;
  priceCents: number;
  compareAtCents?: number | null;
  costCents?: number | null;
  stock: number;
  weightG: number;
  warrantyMonths: number;
  specs: Record<string, string>;
  active: boolean;
  featured: boolean;
  bestSeller: boolean;
}) {
  return {
    name: p.name,
    slug: p.slug,
    description: p.description,
    brand: p.brand,
    sku: p.sku,
    category_id: p.categoryId,
    price_cents: p.priceCents,
    compare_at_cents: p.compareAtCents ?? null,
    cost_cents: p.costCents ?? null,
    stock: p.stock,
    weight_g: p.weightG,
    warranty_months: p.warrantyMonths,
    specs: p.specs,
    active: p.active,
    featured: p.featured,
    best_seller: p.bestSeller,
  };
}

export type AdminStats = {
  productsTotal: number;
  productsActive: number;
  productsOutOfStock: number;
  categoriesTotal: number;
  customersTotal: number;
};

export async function adminStats(): Promise<AdminStats> {
  const supabase = await sb();

  const [total, active, outOfStock, categories, customers] = await Promise.all([
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .eq("active", true),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .eq("stock", 0),
    supabase.from("categories").select("id", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
  ]);

  for (const r of [total, active, outOfStock, categories, customers]) {
    if (r.error) {
      const e = r.error;
      const detail = [e.code, e.message, e.details, e.hint].filter(Boolean).join(" | ");
      // Contagens usam HEAD (sem corpo): o erro pode vir sem mensagem, então o status HTTP entra no diagnóstico.
      throw new Error(
        `Falha ao calcular estatísticas (HTTP ${r.status ?? "?"}): ${detail || "sem detalhes do Supabase"}`,
      );
    }
  }

  return {
    productsTotal: total.count ?? 0,
    productsActive: active.count ?? 0,
    productsOutOfStock: outOfStock.count ?? 0,
    categoriesTotal: categories.count ?? 0,
    customersTotal: customers.count ?? 0,
  };
}

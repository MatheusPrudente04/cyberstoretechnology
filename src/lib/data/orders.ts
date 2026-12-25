import { createClient } from "@/lib/supabase/server";

/**
 * Leituras de pedidos (Fase 5).
 * O RLS do Postgres é a fonte de autoridade: um cliente só enxerga os
 * próprios pedidos; staff (manager/admin) enxerga todos — igual ao resto
 * do sistema (mesmo padrão de lib/data/admin.ts).
 */

async function sb() {
  return createClient();
}

function throwIf(error: { message: string } | null, context: string): void {
  if (error) {
    throw new Error(`Falha ao ler pedidos (${context}): ${error.message}`);
  }
}

export type OrderListItem = {
  id: string;
  number: number;
  status: string;
  total_cents: number;
  created_at: string;
  items_count: number;
};

export type OrderItemRow = {
  id: string;
  product_id: string | null;
  name: string;
  slug: string | null;
  variant: string | null;
  quantity: number;
  unit_price_cents: number;
  line_total_cents: number;
  image_url: string | null;
};

export type OrderDetail = OrderListItem & {
  user_id: string;
  subtotal_cents: number;
  freight_cents: number;
  discount_cents: number;
  weight_g: number;
  coupon_code: string | null;
  coupon_discount_cents: number | null;
  cep: string;
  recipient: string;
  street: string;
  street_number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  country: string;
  items: OrderItemRow[];
};

type OrdersWithCount = {
  id: string;
  number: number;
  status: string;
  total_cents: number;
  created_at: string;
  user_id: string;
  items: { count: number }[];
};

function mapListItem(row: OrdersWithCount): OrderListItem {
  return {
    id: row.id,
    number: row.number,
    status: row.status,
    total_cents: row.total_cents,
    created_at: row.created_at,
    items_count: row.items?.[0]?.count ?? 0,
  };
}

/** Pedidos do usuário logado (RLS restringe ao dono). */
export async function listMyOrders(): Promise<OrderListItem[]> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("orders")
    .select("id, number, status, total_cents, created_at, items(count)")
    .order("number", { ascending: false });
  throwIf(error, "lista");
  return ((data ?? []) as unknown as OrdersWithCount[]).map(mapListItem);
}

/** Detalhe de um pedido pelo número (RLS: dono ou staff). */
export async function getMyOrder(number: number): Promise<OrderDetail | null> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, number, status, total_cents, subtotal_cents, freight_cents, discount_cents, weight_g, coupon_code, coupon_discount_cents, cep, recipient, street, street_number, complement, district, city, state, country, created_at, user_id, items(*)",
    )
    .eq("number", number)
    .maybeSingle();
  throwIf(error, "detalhe");
  return data as unknown as OrderDetail | null;
}

export type AdminOrderListItem = OrderListItem & {
  user_id: string;
  customer: { name: string; email: string } | null;
};

/** Pedidos de todos os clientes (visão staff). */
export async function adminListOrders(): Promise<AdminOrderListItem[]> {
  const supabase = await sb();
  const { data, error } = await supabase
    .from("orders")
    .select("id, number, status, total_cents, created_at, user_id, items(count)")
    .order("number", { ascending: false })
    .limit(100);
  throwIf(error, "lista admin");

  const rows = (data ?? []) as unknown as OrdersWithCount[];
  const userIds = [...new Set(rows.map((r) => r.user_id))];

  let profiles: { id: string; name: string; email: string }[] = [];
  if (userIds.length > 0) {
    const { data: profileRows, error: profileError } = await supabase
      .from("profiles")
      .select("id, name, email")
      .in("id", userIds);
    throwIf(profileError, "clientes");
    profiles = (profileRows ?? []) as unknown as typeof profiles;
  }
  const byId = new Map(profiles.map((p) => [p.id, p]));

  return rows.map((row) => ({
    ...mapListItem(row),
    user_id: row.user_id,
    customer: byId.get(row.user_id) ?? null,
  }));
}

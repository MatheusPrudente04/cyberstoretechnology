import { NextResponse } from "next/server";
import { checkoutQuoteSchema, type QuoteResult } from "@/lib/validations/sales";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * POST /api/checkout/quote — cotação do pedido (Fase 5).
 * Não grava nada: chama a função SQL `quote_order` (SECURITY DEFINER), que
 * relê produtos, estoque, frete e cupom NO BANCO. O frontend nunca envia
 * preços — apenas { product_id, quantity, variant }.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Supabase não configurado. Veja docs/supabase-setup.md." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Corpo JSON inválido." }, { status: 400 });
  }

  const parsed = checkoutQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("quote_order", {
    p_items: parsed.data.items,
    p_cep: parsed.data.cep,
    p_coupon: parsed.data.coupon ?? null,
  });

  if (error) {
    console.error("[checkout/quote] rpc:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível calcular a cotação." },
      { status: 500 },
    );
  }
  if (!data) {
    return NextResponse.json(
      { ok: false, error: "Cotação indisponível no momento." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, data: data as QuoteResult });
}

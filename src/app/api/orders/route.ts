import { NextResponse } from "next/server";
import { checkoutOrderSchema } from "@/lib/validations/sales";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * POST /api/orders — cria o pedido (Fase 5).
 * O dinheiro é 100% do servidor: `create_order` (SQL, SECURITY DEFINER)
 * recalcula preços/frete/cupom, baixa estoque em transação e grava o
 * endereço. O handler só valida a forma (Zod), exige sessão e mapeia erros.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Supabase não configurado. Veja docs/supabase-setup.md." },
      { status: 503 },
    );
  }

  const supabase = await createClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims ?? null;
  if (!claims) {
    return NextResponse.json(
      { ok: false, error: "Faça login para finalizar a compra." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Corpo JSON inválido." }, { status: 400 });
  }

  const parsed = checkoutOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase.rpc("create_order", {
    p_items: parsed.data.items,
    p_address: { ...parsed.data.address, country: "BR" },
    p_cep: parsed.data.cep,
    p_coupon: parsed.data.coupon ?? null,
  });

  if (error) {
    const message = error.message ?? "";
    // Erros lançados pelas validações da função SQL (raise exception):
    if (message.includes("Sessão")) {
      return NextResponse.json({ ok: false, error: message }, { status: 401 });
    }
    if (/(Cupom|Estoque|Endereço|Freite)/.test(message)) {
      return NextResponse.json({ ok: false, error: message }, { status: 400 });
    }
    console.error("[orders] rpc create_order:", message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível criar o pedido. Tente novamente." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, data }, { status: 201 });
}

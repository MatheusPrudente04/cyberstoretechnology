import { NextResponse } from "next/server";
import { authorizeAdmin, adminAuthErrorResponse } from "@/lib/auth/admin";
import { parseCouponForm } from "@/lib/validations/sales";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/admin/coupons — cria cupom (Fase 5).
 * Autorização: sessão + papel manager/admin + RLS. Validação: Zod/parsing
 * no servidor (parseCouponForm). O desconto é aplicado apenas na cotação/
 * criação do pedido, pelas funções SQL.
 */
export async function POST(request: Request) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return adminAuthErrorResponse(auth);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Corpo JSON inválido." }, { status: 400 });
  }

  const parsed = parseCouponForm(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("coupons")
    .insert(parsed.data)
    .select("id, code")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { ok: false, error: "Já existe um cupom com esse código." },
        { status: 409 },
      );
    }
    console.error("[admin/coupons] insert:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível salvar o cupom." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, coupon: data }, { status: 201 });
}

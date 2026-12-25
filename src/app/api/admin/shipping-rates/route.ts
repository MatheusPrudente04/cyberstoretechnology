import { NextResponse } from "next/server";
import { authorizeAdmin, adminAuthErrorResponse } from "@/lib/auth/admin";
import { parseRateForm } from "@/lib/validations/sales";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/admin/shipping-rates — cria tarifa de frete (Fase 5).
 * Autorização: sessão + papel manager/admin + RLS. Validação no servidor,
 * inclusive checagem de sobreposição de faixas de CEP.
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

  const parsed = parseRateForm(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  const supabase = await createClient();

  // Faixas não podem se sobrepor (senão o frete ficaria ambíguo).
  const { data: existing, error: listError } = await supabase
    .from("shipping_rates")
    .select("cep_start, cep_end");
  if (listError) {
    console.error("[admin/shipping-rates] list:", listError.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível verificar as tarifas existentes." },
      { status: 500 },
    );
  }
  const overlaps = (existing ?? []).some(
    (r) => parsed.data.cep_start <= r.cep_end && r.cep_start <= parsed.data.cep_end,
  );
  if (overlaps) {
    return NextResponse.json(
      { ok: false, error: "Esta faixa de CEP sobrepõe uma tarifa existente." },
      { status: 409 },
    );
  }

  const { data, error } = await supabase
    .from("shipping_rates")
    .insert(parsed.data)
    .select("id, cep_start, cep_end")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { ok: false, error: "Já existe uma tarifa para esta faixa." },
        { status: 409 },
      );
    }
    console.error("[admin/shipping-rates] insert:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível salvar a tarifa." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, rate: data }, { status: 201 });
}

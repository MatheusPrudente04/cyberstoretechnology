import { NextResponse } from "next/server";
import { authorizeAdmin, adminAuthErrorResponse } from "@/lib/auth/admin";
import { adminProductApiSchema } from "@/lib/validations/product";
import { createClient } from "@/lib/supabase/server";
import { toProductDbFields } from "@/lib/data/admin";

/**
 * POST /api/admin/products — cria produto (Fase 4).
 * Autorização: sessão + papel manager/admin + RLS. Validação: Zod no servidor.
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

  const parsed = adminProductApiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .insert(toProductDbFields(parsed.data))
    .select("id, slug")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { ok: false, error: "Slug ou SKU já existe." },
        { status: 409 },
      );
    }
    console.error("[admin/products] insert:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível salvar o produto." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, product: data }, { status: 201 });
}

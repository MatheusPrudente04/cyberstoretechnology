import { NextResponse } from "next/server";
import { authorizeAdmin, adminAuthErrorResponse } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const idSchema = z.string().uuid();

/**
 * DELETE /api/admin/coupons/[id] — exclui cupom (Fase 5).
 * Cupons já usados em pedidos não podem ser excluídos (FK) → 409 honesto.
 */
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return adminAuthErrorResponse(auth);

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "ID inválido." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("coupons").delete().eq("id", id).select("id");

  if (error) {
    if (error.code === "23503") {
      return NextResponse.json(
        { ok: false, error: "Cupom já utilizado em pedidos e não pode ser excluído." },
        { status: 409 },
      );
    }
    console.error("[admin/coupons] delete:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível excluir o cupom." },
      { status: 500 },
    );
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ ok: false, error: "Cupom não encontrado." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

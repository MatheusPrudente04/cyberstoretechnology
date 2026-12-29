import { NextResponse } from "next/server";
import { authorizeAdmin, adminAuthErrorResponse } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const idSchema = z.string().uuid();

/** DELETE /api/admin/shipping-rates/[id] — exclui tarifa de frete (Fase 5). */
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return adminAuthErrorResponse(auth);

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "ID inválido." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("shipping_rates").delete().eq("id", id).select("id");

  if (error) {
    console.error("[admin/shipping-rates] delete:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível excluir a tarifa." },
      { status: 500 },
    );
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ ok: false, error: "Tarifa não encontrada." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

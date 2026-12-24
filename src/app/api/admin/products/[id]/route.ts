import { NextResponse } from "next/server";
import { authorizeAdmin, adminAuthErrorResponse } from "@/lib/auth/admin";
import { adminProductApiSchema } from "@/lib/validations/product";
import { createClient } from "@/lib/supabase/server";
import { toProductDbFields } from "@/lib/data/admin";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/products/[id] — atualiza produto (payload completo validado). */
export async function PATCH(request: Request, { params }: Params) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return adminAuthErrorResponse(auth);

  const { id } = await params;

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
    .update(toProductDbFields(parsed.data))
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { ok: false, error: "Slug ou SKU já existe." },
        { status: 409 },
      );
    }
    console.error("[admin/products] update:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível atualizar o produto." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json({ ok: false, error: "Produto não encontrado." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

/** DELETE /api/admin/products/[id] — exclusão LÓGICA (deleted_at + inativo). */
export async function DELETE(_request: Request, { params }: Params) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return adminAuthErrorResponse(auth);

  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .update({ deleted_at: new Date().toISOString(), active: false })
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[admin/products] delete:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível excluir o produto." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json({ ok: false, error: "Produto não encontrado." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

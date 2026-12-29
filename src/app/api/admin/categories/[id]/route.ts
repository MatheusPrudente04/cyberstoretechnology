import { NextResponse } from "next/server";
import { authorizeAdmin, adminAuthErrorResponse } from "@/lib/auth/admin";
import { adminCategoryApiSchema } from "@/lib/validations/product";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/categories/[id] — atualiza categoria. */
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

  const parsed = adminCategoryApiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .update(parsed.data)
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ ok: false, error: "Slug já existe." }, { status: 409 });
    }
    console.error("[admin/categories] update:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível atualizar a categoria." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json({ ok: false, error: "Categoria não encontrada." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

/**
 * DELETE /api/admin/categories/[id] — exclusão LÓGICA.
 * Bloqueia se houver produtos ativos vinculados (evita órfãos no catálogo).
 */
export async function DELETE(_request: Request, { params }: Params) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return adminAuthErrorResponse(auth);

  const { id } = await params;
  const supabase = await createClient();

  const { count, error: countError } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id)
    .is("deleted_at", null);

  if (countError) {
    console.error("[admin/categories] count products:", countError.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível verificar os produtos da categoria." },
      { status: 500 },
    );
  }

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      { ok: false, error: "Existem produtos nesta categoria. Mova-os antes de excluir." },
      { status: 409 },
    );
  }

  const { data, error } = await supabase
    .from("categories")
    .update({ deleted_at: new Date().toISOString(), active: false })
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[admin/categories] delete:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível excluir a categoria." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json({ ok: false, error: "Categoria não encontrada." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

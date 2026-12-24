import { NextResponse } from "next/server";
import { authorizeAdmin, adminAuthErrorResponse } from "@/lib/auth/admin";
import { adminCategoryApiSchema } from "@/lib/validations/product";
import { createClient } from "@/lib/supabase/server";

/** POST /api/admin/categories — cria categoria (Fase 4). */
export async function POST(request: Request) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return adminAuthErrorResponse(auth);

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
    .insert(parsed.data)
    .select("id, slug")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ ok: false, error: "Slug já existe." }, { status: 409 });
    }
    console.error("[admin/categories] insert:", error.message);
    return NextResponse.json(
      { ok: false, error: "Não foi possível salvar a categoria." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, category: data }, { status: 201 });
}

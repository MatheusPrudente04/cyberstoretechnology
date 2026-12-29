import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { registerSchema } from "@/lib/validations/auth";


/**
 * POST /api/auth/register — cadastro (Fase 3).
 * Valida com Zod no servidor e cria o usuário no Supabase Auth.
 * A trigger `handle_new_user` (migration 0001) cria profile + papel padrão.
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

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 },
    );
  }

  const { name, email, password } = parsed.data;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });

    if (error) {
      const message =
        error.code === "user_already_exists"
          ? "Este e-mail já está cadastrado."
          : error.code === "weak_password"
            ? "Senha fraca: use ao menos 8 caracteres."
            : "Não foi possível criar a conta. Tente novamente.";
      return NextResponse.json({ ok: false, error: message }, { status: 400 });
    }

    const needsConfirmation = !data.session;
    return NextResponse.json(
      {
        ok: true,
        user: data.user ? { id: data.user.id, email } : undefined,
        message: needsConfirmation
          ? "Conta criada! Confirme seu e-mail para entrar."
          : "Conta criada com sucesso!",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[auth/register]", err);
    return NextResponse.json(
      { ok: false, error: "Erro interno ao criar a conta." },
      { status: 500 },
    );
  }
}

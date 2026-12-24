import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { loginSchema } from "@/lib/validations/auth";


/**
 * POST /api/auth/login — sessão via Supabase Auth (Fase 3).
 * As cookies de sessão são gravadas pelo server client (setAll).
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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 },
    );
  }

  const { email, password } = parsed.data;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      const message =
        error.code === "invalid_credentials" || /invalid login credentials/i.test(error.message)
          ? "E-mail ou senha incorretos."
          : error.code === "email_not_confirmed"
            ? "Confirme seu e-mail antes de entrar."
            : "Não foi possível entrar. Tente novamente.";
      return NextResponse.json({ ok: false, error: message }, { status: 401 });
    }

    return NextResponse.json({
      ok: true,
      user: { id: data.user.id, email: data.user.email },
    });
  } catch (err) {
    console.error("[auth/login]", err);
    return NextResponse.json({ ok: false, error: "Erro interno ao entrar." }, { status: 500 });
  }
}

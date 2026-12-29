import { connection, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * GET /api/auth/me — usuário autenticado (ou 401).
 * Usa `getClaims()`, que verifica a assinatura do JWT no servidor.
 * Nunca confie em getSession() para decisões de segurança.
 */
export async function GET() {
  await connection();

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { authenticated: false, error: "Supabase não configurado." },
      { status: 503 },
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    const claims = data?.claims ?? null;

    if (error || !claims) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const metadata = (claims.user_metadata ?? {}) as Record<string, unknown>;
    return NextResponse.json({
      authenticated: true,
      user: {
        id: claims.sub,
        email: claims.email,
        name: typeof metadata.name === "string" ? metadata.name : null,
      },
    });
  } catch (err) {
    console.error("[auth/me]", err);
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}

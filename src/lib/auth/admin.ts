import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Autorização do painel admin (Fase 4) — defesa em profundidade.
 *
 * Duas camadas protegem /admin e /api/admin/*:
 * 1. RLS no Postgres (políticas manager/admin nas migrations);
 * 2. esta checagem no servidor, ANTES de qualquer leitura/escrita.
 *
 * O papel é lido de `user_roles` com a sessão do próprio usuário —
 * nunca se confia em valor enviado pelo frontend.
 */

export type AdminRole = "manager" | "admin";

export type AdminAuthResult =
  | { ok: true; userId: string; role: AdminRole }
  | { ok: false; status: 401 | 403 | 503; error: string };

/** Usado nos Route Handlers: distinguish503 (sem config) / 401 (sem sessão) / 403 (papel errado). */
export async function authorizeAdmin(): Promise<AdminAuthResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, status: 503, error: "Supabase não configurado. Veja docs/supabase-setup.md." };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;
  if (!claims || typeof claims.sub !== "string") {
    return { ok: false, status: 401, error: "Sessão inválida. Entre novamente." };
  }

  const { data: roleRow, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", claims.sub)
    .maybeSingle();

  if (error) {
    console.error("[auth/admin] falha ao ler user_roles:", error.message);
    return { ok: false, status: 403, error: "Não foi possível verificar seu acesso." };
  }

  if (roleRow?.role !== "manager" && roleRow?.role !== "admin") {
    return { ok: false, status: 403, error: "Acesso restrito a administradores." };
  }

  // MFA obrigatória: a sessão precisa ter fator verificado (aal2).
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel !== "aal2") {
    return { ok: false, status: 403, error: "Verificação em dois fatores necessária." };
  }

  return { ok: true, userId: claims.sub, role: roleRow.role };
}

export type SessionInfo = {
  userId: string;
  email: string | null;
  name: string | null;
  role: string | null;
} | null;

/** Sessão + papel para uso no layout do admin (redireciona quem não é admin). */
export async function getAdminSession(): Promise<SessionInfo> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;
  if (!claims || typeof claims.sub !== "string") return null;

  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", claims.sub)
    .maybeSingle();

  const metadata = (claims.user_metadata ?? {}) as Record<string, unknown>;
  return {
    userId: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
    name: typeof metadata.name === "string" ? metadata.name : null,
    role: roleRow?.role ?? null,
  };
}

/** Helper p/ Route Handlers: resposta JSON de erro pronta. */
export function adminAuthErrorResponse(result: Extract<AdminAuthResult, { ok: false }>) {
  return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
}

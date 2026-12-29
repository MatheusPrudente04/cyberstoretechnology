import { createClient } from "@/lib/supabase/server";

/**
 * Estado da verificação em dois fatores (MFA/TOTP) do usuário atual.
 * - aal: nível da sessão. "aal2" = fator verificado neste login.
 * - hasVerifiedFactor: já existe um app autenticador cadastrado e confirmado.
 * Sempre lido no servidor, a partir do JWT verificado.
 */
export type MfaState = {
  aal: "aal1" | "aal2" | null;
  hasVerifiedFactor: boolean;
};

export async function getMfaState(): Promise<MfaState> {
  const supabase = await createClient();
  const [{ data: aalData }, { data: factors }] = await Promise.all([
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    supabase.auth.mfa.listFactors(),
  ]);

  const hasVerifiedFactor = (factors?.totp ?? []).some((f) => f.status === "verified");
  const level = aalData?.currentLevel;
  const aal: MfaState["aal"] = level === "aal2" ? "aal2" : level === "aal1" ? "aal1" : null;
  return { aal, hasVerifiedFactor };
}

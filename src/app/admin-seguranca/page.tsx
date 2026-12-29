import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { MfaChallenge } from "@/components/admin/mfa-challenge";
import { getAdminSession } from "@/lib/auth/admin";
import { getMfaState } from "@/lib/auth/mfa";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Segurança do admin: cadastro/verificação do app autenticador (MFA).
 * Fica FORA do layout /admin de propósito, para não gerar laço de redirecionamento.
 * Quem já está com MFA verificada nesta sessão é levado ao painel.
 */
export const instant = false;

export const metadata = { title: "Verificação em dois fatores · Admin" };

export default async function AdminSegurancaPage() {
  if (!isSupabaseConfigured()) {
    return (
      <Container className="py-16">
        <SupabaseNotConfigured context="conta" />
      </Container>
    );
  }

  const session = await getAdminSession();
  if (!session) redirect("/login");
  if (session.role !== "manager" && session.role !== "admin") redirect("/conta");

  const mfa = await getMfaState();
  if (mfa.aal === "aal2") redirect("/admin");

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <MfaChallenge hasVerifiedFactor={mfa.hasVerifiedFactor} email={session.email} />
    </Container>
  );
}

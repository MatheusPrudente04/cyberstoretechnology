import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { CheckoutClient } from "@/components/checkout/checkout-client";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Finalizar compra" };

/**
 * Rota bloqueante por definição: exige sessão (cookies + JWT) e o proxy
 * também redireciona /checkout sem login. `instant = false` (doc Next:
 * "runtime data during prerendering").
 */
export const instant = false;

export default async function CheckoutPage() {
  if (!isSupabaseConfigured()) {
    return (
      <Container className="py-16">
        <h1 className="mb-6 text-3xl font-bold text-grafite">Finalizar compra</h1>
        <SupabaseNotConfigured context="conta" />
      </Container>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;
  if (!claims) redirect("/login");

  const metadata = (claims.user_metadata ?? {}) as Record<string, unknown>;
  const name = typeof metadata.name === "string" && metadata.name ? metadata.name : null;

  return (
    <Container className="py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-grafite">Finalizar compra</h1>
        <p className="mt-1 text-gray-500">
          Estamos com você{name ? `, ${name}` : ""}. Frete e desconto são calculados no servidor
          antes de você confirmar.
        </p>
      </div>
      <CheckoutClient />
    </Container>
  );
}

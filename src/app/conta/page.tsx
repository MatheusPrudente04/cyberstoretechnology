import Link from "next/link";
import { redirect } from "next/navigation";
import { ShoppingBag, User } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { LogoutButton } from "@/components/auth/logout-button";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Minha conta" };

/**
 * Rota bloqueante por definição: o conteúdo depende da sessão do request
 * (`cookies()` + verificação de JWT). Por isso `instant = false` — doc Next:
 * "Next.js encountered runtime data during prerendering".
 */
export const instant = false;

export default async function ContaPage() {
  if (!isSupabaseConfigured()) {
    return (
      <Container className="py-16">
        <h1 className="mb-6 text-3xl font-bold text-grafite">Minha conta</h1>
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
  const email = typeof claims.email === "string" ? claims.email : "—";

  return (
    <Container className="py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-grafite">Minha conta</h1>
          <p className="mt-1 text-gray-500">Bem-vindo{name ? `, ${name}` : ""}.</p>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand/10 text-brand">
                <User className="h-5 w-5" />
              </span>
              <p className="font-semibold text-grafite">Dados da conta</p>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-gray-500">Nome</dt>
                <dd className="text-grafite">{name ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-500">E-mail</dt>
                <dd className="text-grafite">{email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-500">ID</dt>
                <dd className="truncate font-mono text-xs text-gray-400">{claims.sub}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand/10 text-brand">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <p className="font-semibold text-grafite">Meus pedidos</p>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              Nenhum pedido ainda. Seus pedidos reais aparecerão aqui após o checkout (Fase 5) e
              a confirmação de pagamento (Fase 6). Não exibimos pedidos de demonstração.
            </p>
            <Link
              href="/produtos"
              className="mt-4 inline-block text-sm font-medium text-brand hover:underline"
            >
              Continuar comprando
            </Link>
          </CardContent>
        </Card>
      </div>

      <p className="mt-8 text-xs text-gray-400">
        Endereços, favoritos e preferências de privacidade serão gerenciados nas próximas fases
        (checkout e LGPD).
      </p>
    </Container>
  );
}

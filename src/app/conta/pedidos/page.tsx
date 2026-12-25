import Link from "next/link";
import { redirect } from "next/navigation";
import { Package } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { listMyOrders } from "@/lib/data/orders";
import { formatBRL } from "@/lib/utils";

export const metadata = { title: "Meus pedidos" };

/**
 * Rota bloqueante por definição: lista depende da sessão (cookies + JWT)
 * e do RLS. `instant = false` (doc Next: runtime data no prerender).
 */
export const instant = false;

const statusLabel: Record<string, string> = {
  pending_payment: "Aguardando pagamento",
  paid: "Pago",
  processing: "Em preparo",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
  refunded: "Estornado",
};

function statusBadge(status: string) {
  const label = statusLabel[status] ?? status;
  if (status === "pending_payment") {
    return <Badge className="bg-amber-100 text-amber-700">{label}</Badge>;
  }
  if (status === "cancelled" || status === "refunded") {
    return <Badge className="bg-gray-200 text-gray-600">{label}</Badge>;
  }
  return <Badge className="bg-green-100 text-green-700">{label}</Badge>;
}

export default async function MeusPedidosPage() {
  if (!isSupabaseConfigured()) {
    return (
      <Container className="py-16">
        <h1 className="mb-6 text-3xl font-bold text-grafite">Meus pedidos</h1>
        <SupabaseNotConfigured context="conta" />
      </Container>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;
  if (!claims) redirect("/login");

  const orders = await listMyOrders();

  return (
    <Container className="py-12">
      <div className="mb-6">
        <Link href="/conta" className="text-sm font-medium text-brand hover:underline">
          ← Minha conta
        </Link>
        <h1 className="mt-2 text-3xl font-bold text-grafite">Meus pedidos</h1>
        <p className="mt-1 text-gray-500">
          {orders.length === 0
            ? "Você ainda não fez nenhum pedido."
            : `${orders.length} ${orders.length === 1 ? "pedido" : "pedidos"}.`}
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gray-100 text-gray-400">
            <Package className="h-6 w-6" />
          </span>
          <p className="mt-4 font-medium text-grafite">Nenhum pedido ainda</p>
          <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">
            Aproveite o catálogo e finalize um checkout — o pedido aparecerá aqui com status
            real. Não exibimos pedidos de demonstração.
          </p>
          <Link
            href="/produtos"
            className="mt-5 inline-block text-sm font-medium text-brand hover:underline"
          >
            Ver produtos
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/conta/pedidos/${o.number}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-brand"
              >
                <div>
                  <p className="font-mono font-semibold text-grafite">Pedido #{o.number}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(o.created_at).toLocaleString("pt-BR")} · {o.items_count}{" "}
                    {o.items_count === 1 ? "item" : "itens"}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-grafite">{formatBRL(o.total_cents)}</span>
                  {statusBadge(o.status)}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getMyOrder } from "@/lib/data/orders";
import { formatBRL } from "@/lib/utils";

export const metadata = { title: "Detalhe do pedido" };

/** Rota bloqueante: depende da sessão por request (docs Next: instant). */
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

type Props = { params: Promise<{ id: string }> };

export default async function PedidoDetalhePage({ params }: Props) {
  if (!isSupabaseConfigured()) {
    return (
      <Container className="py-16">
        <h1 className="mb-6 text-3xl font-bold text-grafite">Pedido</h1>
        <SupabaseNotConfigured context="conta" />
      </Container>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;
  if (!claims) redirect("/login");

  const { id } = await params;
  if (!/^\d{1,12}$/.test(id)) notFound();
  const order = await getMyOrder(Number(id));
  if (!order) notFound();

  const status = statusLabel[order.status] ?? order.status;

  return (
    <Container className="py-12">
      <div className="mb-6">
        <Link href="/conta/pedidos" className="text-sm font-medium text-brand hover:underline">
          ← Meus pedidos
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-grafite">Pedido #{order.number}</h1>
            <p className="mt-1 text-sm text-gray-500">
              Feito em {new Date(order.created_at).toLocaleString("pt-BR")}
            </p>
          </div>
          <Badge
            className={
              order.status === "pending_payment"
                ? "bg-amber-100 text-amber-700"
                : "bg-green-100 text-green-700"
            }
          >
            {status}
          </Badge>
        </div>
      </div>

      {/* Aviso honesto: pagamento chega na Fase 6 */}
      {order.status === "pending_payment" && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <strong>Pagamento pendente.</strong> O pedido está reservado, mas{" "}
          <strong>ainda não há pagamento</strong>: a integração com o Mercado Pago é a Fase 6 do
          projeto. Nada foi cobrado e nenhum status é simulado.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <div className="rounded-xl border border-gray-200 bg-white">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="font-semibold text-grafite">Itens</h2>
            </div>
            <ul className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 px-5 py-4">
                  <div>
                    <p className="font-medium text-grafite">{item.name}</p>
                    {item.variant && <p className="text-sm text-gray-500">{item.variant}</p>}
                    <p className="mt-1 text-sm text-gray-500">
                      {item.quantity} × {formatBRL(item.unit_price_cents)}
                    </p>
                  </div>
                  <span className="font-medium">{formatBRL(item.line_total_cents)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-1.5 border-t border-gray-100 px-5 py-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatBRL(order.subtotal_cents)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Frete</span>
                <span>{formatBRL(order.freight_cents)}</span>
              </div>
              {order.discount_cents > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Desconto{order.coupon_code ? ` (${order.coupon_code})` : ""}</span>
                  <span>− {formatBRL(order.discount_cents)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-semibold text-grafite">
                <span>Total</span>
                <span>{formatBRL(order.total_cents)}</span>
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold text-grafite">Endereço de entrega</h2>
            <address className="mt-3 text-sm not-italic leading-relaxed text-gray-600">
              {order.recipient}
              <br />
              {order.street}, {order.street_number}
              {order.complement ? ` — ${order.complement}` : ""}
              <br />
              {order.district ? `${order.district} — ` : ""}
              {order.city}/{order.state}
              <br />
              CEP {order.cep.slice(0, 5)}-{order.cep.slice(5)}
            </address>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold text-grafite">Resumo</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Status</dt>
                <dd className="font-medium text-grafite">{status}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Peso total</dt>
                <dd className="text-grafite">{(order.weight_g / 1000).toFixed(2)} kg</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Total</dt>
                <dd className="font-semibold text-grafite">{formatBRL(order.total_cents)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </Container>
  );
}

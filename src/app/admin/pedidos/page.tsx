import Link from "next/link";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Badge } from "@/components/ui/badge";
import { adminListOrders } from "@/lib/data/orders";
import { formatBRL } from "@/lib/utils";

export const metadata = { title: "Pedidos" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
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

export default async function AdminPedidosPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const orders = await adminListOrders();

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-grafite">Pedidos</h1>
        <p className="mt-1 text-sm text-gray-500">
          {orders.length} {orders.length === 1 ? "pedido" : "pedidos"} reais — visão de todos os
          clientes (staff). Pagamentos são confirmados na Fase 6 (Mercado Pago).
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="font-medium text-grafite">Sem pedidos por enquanto</p>
          <p className="mt-1 text-sm text-gray-500">
            Pedidos aparecem aqui quando um cliente finaliza o checkout. Nada de demonstração.
          </p>
          <Link
            href="/admin/cupons"
            className="mt-5 inline-block text-sm font-medium text-brand hover:underline"
          >
            Criar um cupom de boas-vindas
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-light text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Pedido</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3 text-right">Itens</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono font-medium text-grafite">#{o.number}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-grafite">{o.customer?.name ?? "—"}</p>
                    <p className="text-xs text-gray-400">{o.customer?.email ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">{o.items_count}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatBRL(o.total_cents)}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(o.created_at).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-4 py-3">{statusBadge(o.status)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/conta/pedidos/${o.number}`}
                      className="text-sm font-medium text-brand hover:underline"
                    >
                      Ver detalhes
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

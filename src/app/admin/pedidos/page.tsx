import Link from "next/link";
import { ShoppingCart } from "lucide-react";

export const metadata = { title: "Pedidos" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default function AdminPedidosPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-grafite">Pedidos</h1>
      <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gray-100 text-gray-400">
          <ShoppingCart className="h-6 w-6" />
        </span>
        <p className="mt-4 font-medium text-grafite">Sem pedidos por enquanto</p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">
          A tabela <code className="rounded bg-gray-100 px-1 text-xs">orders</code> será criada na{" "}
          <strong>Fase 5 (Checkout)</strong> e ligada aos pagamentos do Mercado Pago na Fase 6.
          Aqui só aparecerão pedidos <strong>reais</strong> — nenhum de demonstração.
        </p>
        <Link
          href="/admin"
          className="mt-5 inline-block text-sm font-medium text-brand hover:underline"
        >
          Voltar ao dashboard
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";
import { Truck } from "lucide-react";

export const metadata = { title: "Fornecedores" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default function AdminFornecedoresPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-grafite">Fornecedores</h1>
      <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gray-100 text-gray-400">
          <Truck className="h-6 w-6" />
        </span>
        <p className="mt-4 font-medium text-grafite">Dropshipping ainda não configurado</p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">
          Fornecedores, associação de produtos, envio de pedidos e rastreamento chegam na{" "}
          <strong>Fase 7 (Dropshipping)</strong> e <strong>Fase 8 (Logística)</strong>, com
          adapters de API documentados e fluxo manual de fallback — nunca integrações fictícias.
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

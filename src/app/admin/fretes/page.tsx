import Link from "next/link";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ApiDeleteButton } from "@/components/admin/api-delete-button";
import { adminListShippingRates } from "@/lib/data/admin";
import { formatBRL, cn } from "@/lib/utils";

export const metadata = { title: "Fretes" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

function formatCep(cep: string): string {
  return `${cep.slice(0, 5)}-${cep.slice(5)}`;
}

export default async function AdminFretesPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const rates = await adminListShippingRates();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-grafite">Fretes</h1>
          <p className="mt-1 text-sm text-gray-500">
            {rates.length} {rates.length === 1 ? "tarifa" : "tarifas"} por faixa de CEP. Fórmula:{" "}
            <code className="rounded bg-gray-100 px-1 text-xs">
              base + ceil(kg) × por_kg
            </code>{" "}
            (mín. 1 kg), sempre recalculada no servidor.
          </p>
        </div>
        <Link
          href="/admin/fretes/novo"
          className={cn(buttonVariants({ size: "sm" }), "inline-flex")}
        >
          <Plus className="h-4 w-4" />
          Nova tarifa
        </Link>
      </div>

      {rates.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="font-medium text-grafite">Nenhuma tarifa</p>
          <p className="mt-1 text-sm text-gray-500">
            Sem tarifas, o checkout informa &quot;frete indisponível&quot; para qualquer CEP.{" "}
            <strong>Sem frete inventado</strong>.
          </p>
          <Link href="/admin/fretes/novo" className={cn(buttonVariants(), "mt-5 inline-flex")}>
            Criar tarifa
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-light text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Faixa de CEP</th>
                <th className="px-4 py-3 text-right">Base</th>
                <th className="px-4 py-3 text-right">Por kg</th>
                <th className="px-4 py-3 text-right">Prazo</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rates.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-grafite">
                    {formatCep(r.cep_start)} — {formatCep(r.cep_end)}
                  </td>
                  <td className="px-4 py-3 text-right">{formatBRL(r.base_cents)}</td>
                  <td className="px-4 py-3 text-right">{formatBRL(r.per_kg_cents)}</td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {r.estimated_days ? `${r.estimated_days} dias` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {r.active ? (
                      <Badge className="bg-green-100 text-green-700">Ativa</Badge>
                    ) : (
                      <Badge className="bg-gray-200 text-gray-600">Inativa</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ApiDeleteButton
                      apiPath={`/api/admin/shipping-rates/${r.id}`}
                      confirmMessage={`Excluir a tarifa ${formatCep(r.cep_start)}–${formatCep(r.cep_end)}?`}
                    />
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

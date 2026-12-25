import Link from "next/link";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ApiDeleteButton } from "@/components/admin/api-delete-button";
import { adminListCoupons } from "@/lib/data/admin";
import { formatBRL, cn } from "@/lib/utils";

export const metadata = { title: "Cupons" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

function describeValue(type: string, value: number): string {
  return type === "percent" ? `${value}%` : formatBRL(value);
}

export default async function AdminCuponsPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const coupons = await adminListCoupons();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-grafite">Cupons</h1>
          <p className="mt-1 text-sm text-gray-500">
            {coupons.length} {coupons.length === 1 ? "cupom" : "cupons"}. Descontos aplicados só
            na cotação/criação do pedido, validados no banco.
          </p>
        </div>
        <Link
          href="/admin/cupons/novo"
          className={cn(buttonVariants({ size: "sm" }), "inline-flex")}
        >
          <Plus className="h-4 w-4" />
          Novo cupom
        </Link>
      </div>

      {coupons.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="font-medium text-grafite">Nenhum cupom</p>
          <p className="mt-1 text-sm text-gray-500">
            Crie o primeiro desconto para campanhas da loja.
          </p>
          <Link href="/admin/cupons/novo" className={cn(buttonVariants(), "mt-5 inline-flex")}>
            Criar cupom
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-light text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Desconto</th>
                <th className="px-4 py-3">Pedido mínimo</th>
                <th className="px-4 py-3">Usos</th>
                <th className="px-4 py-3">Validade</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {coupons.map((c) => {
                const expired = c.expires_at !== null && new Date(c.expires_at) < new Date();
                return (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-medium text-grafite">{c.code}</td>
                    <td className="px-4 py-3">{describeValue(c.type, c.value)}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {c.min_order_cents ? formatBRL(c.min_order_cents) : "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {c.redeemed_count}
                      {c.max_redemptions ? ` / ${c.max_redemptions}` : ""}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {c.expires_at
                        ? new Date(c.expires_at).toLocaleDateString("pt-BR")
                        : "Sem validade"}
                    </td>
                    <td className="px-4 py-3">
                      {expired ? (
                        <Badge className="bg-gray-200 text-gray-600">Expirado</Badge>
                      ) : !c.active ? (
                        <Badge className="bg-gray-200 text-gray-600">Inativo</Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-700">Ativo</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ApiDeleteButton
                        apiPath={`/api/admin/coupons/${c.id}`}
                        confirmMessage={`Excluir o cupom "${c.code}"?`}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

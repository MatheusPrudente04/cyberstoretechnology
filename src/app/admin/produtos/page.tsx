import Link from "next/link";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ApiDeleteButton } from "@/components/admin/api-delete-button";
import { adminListProducts } from "@/lib/data/admin";
import { formatBRL, cn } from "@/lib/utils";

export const metadata = { title: "Produtos" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default async function AdminProdutosPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const products = await adminListProducts();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-grafite">Produtos</h1>
          <p className="mt-1 text-sm text-gray-500">
            {products.length} {products.length === 1 ? "produto" : "produtos"} no catálogo.
          </p>
        </div>
        <Link
          href="/admin/produtos/novo"
          className={cn(buttonVariants({ size: "sm" }), "inline-flex")}
        >
          <Plus className="h-4 w-4" />
          Novo produto
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="font-medium text-grafite">Nenhum produto ainda</p>
          <p className="mt-1 text-sm text-gray-500">
            Crie o primeiro produto — ele aparece no catálogo da loja na hora.
          </p>
          <Link
            href="/admin/produtos/novo"
            className={cn(buttonVariants(), "mt-5 inline-flex")}
          >
            Criar produto
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-light text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Produto</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3 text-right">Preço</th>
                <th className="px-4 py-3 text-right">Estoque</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-grafite">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.brand}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.sku}</td>
                  <td className="px-4 py-3 text-gray-600">{p.category?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-medium text-grafite">
                    {formatBRL(p.price_cents)}
                  </td>
                  <td
                    className={`px-4 py-3 text-right ${p.stock === 0 ? "font-semibold text-red-600" : "text-gray-600"}`}
                  >
                    {p.stock}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.active ? (
                        <Badge className="bg-green-100 text-green-700">Ativo</Badge>
                      ) : (
                        <Badge className="bg-gray-200 text-gray-600">Inativo</Badge>
                      )}
                      {p.featured && <Badge className="bg-brand/10 text-brand">Destaque</Badge>}
                      {p.best_seller && (
                        <Badge className="bg-amber-100 text-amber-700">Mais vendido</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="flex items-center justify-end gap-3">
                      <Link
                        href={`/admin/produtos/${p.id}`}
                        className="text-sm font-medium text-brand hover:underline"
                      >
                        Editar
                      </Link>
                      <ApiDeleteButton
                        apiPath={`/api/admin/products/${p.id}`}
                        confirmMessage={`Excluir "${p.name}"? (exclusão lógica — pode ser reativada no banco)`}
                      />
                    </span>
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

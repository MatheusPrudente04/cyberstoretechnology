import Link from "next/link";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ApiDeleteButton } from "@/components/admin/api-delete-button";
import { adminListCategories } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

export const metadata = { title: "Categorias" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default async function AdminCategoriasPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const categories = await adminListCategories();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-grafite">Categorias</h1>
          <p className="mt-1 text-sm text-gray-500">
            {categories.length} {categories.length === 1 ? "categoria" : "categorias"}.
          </p>
        </div>
        <Link
          href="/admin/categorias/novo"
          className={cn(buttonVariants({ size: "sm" }), "inline-flex")}
        >
          <Plus className="h-4 w-4" />
          Nova categoria
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="font-medium text-grafite">Nenhuma categoria</p>
          <p className="mt-1 text-sm text-gray-500">
            Crie a primeira para organizar os produtos da loja.
          </p>
          <Link href="/admin/categorias/novo" className={cn(buttonVariants(), "mt-5 inline-flex")}>
            Criar categoria
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-light text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3 text-right">Posição</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-grafite">{c.name}</p>
                    <p className="text-xs text-gray-400">{c.description || "—"}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{c.slug}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{c.position}</td>
                  <td className="px-4 py-3">
                    {c.active ? (
                      <Badge className="bg-green-100 text-green-700">Ativa</Badge>
                    ) : (
                      <Badge className="bg-gray-200 text-gray-600">Inativa</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="flex items-center justify-end gap-3">
                      <Link
                        href={`/admin/categorias/${c.id}`}
                        className="text-sm font-medium text-brand hover:underline"
                      >
                        Editar
                      </Link>
                      <ApiDeleteButton
                        apiPath={`/api/admin/categories/${c.id}`}
                        confirmMessage={`Excluir a categoria "${c.name}"?`}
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

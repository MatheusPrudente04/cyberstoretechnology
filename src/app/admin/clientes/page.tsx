import { Users } from "lucide-react";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Badge } from "@/components/ui/badge";
import { adminListCustomers } from "@/lib/data/admin";

export const metadata = { title: "Clientes" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

const roleLabel: Record<string, string> = {
  customer: "Cliente",
  support: "Suporte",
  manager: "Gestor",
  admin: "Admin",
};

export default async function AdminClientesPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const customers = await adminListCustomers();

  return (
    <div>
      <h1 className="text-2xl font-bold text-grafite">Clientes</h1>
      <p className="mt-1 text-sm text-gray-500">
        {customers.length} {customers.length === 1 ? "conta cadastrada" : "contas cadastradas"} —
        dados reais do Auth.
      </p>

      {customers.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-gray-100 text-gray-400">
            <Users className="h-5 w-5" />
          </span>
          <p className="mt-3 font-medium text-grafite">Nenhuma conta ainda</p>
          <p className="mt-1 text-sm text-gray-500">
            As contas aparecem aqui conforme as pessoas se cadastram na loja.
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-light text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">E-mail</th>
                <th className="px-4 py-3">Papel</th>
                <th className="px-4 py-3">Cadastro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-grafite">{c.name || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{c.email}</td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        c.role === "admin" || c.role === "manager"
                          ? "bg-brand/10 text-brand"
                          : "bg-gray-100 text-gray-600"
                      }
                    >
                      {roleLabel[c.role ?? ""] ?? c.role ?? "—"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(c.created_at).toLocaleDateString("pt-BR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-6 text-xs text-gray-400">
        LGPD: o painel exibe apenas os dados necessários ao atendimento. Ferramentas de
        exportação/anonimização serão adicionadas conforme exigido na Fase 9 (Segurança).
      </p>
    </div>
  );
}

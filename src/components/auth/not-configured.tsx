import Link from "next/link";
import { TriangleAlert } from "lucide-react";

/**
 * Estado honesto exibido quando o Supabase ainda não foi configurado.
 * NÃO simula autenticação — aponta o passo a passo real.
 */
export function SupabaseNotConfigured({ context }: { context: "auth" | "conta" }) {
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-center">
      <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-amber-100 text-amber-700">
        <TriangleAlert className="h-5 w-5" />
      </span>
      <p className="mt-3 font-semibold text-grafite">
        {context === "auth" ? "Autenticação não configurada" : "Conta indisponível"}
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
        O Supabase ainda não está conectado a este ambiente. Siga o guia{" "}
        <code className="rounded bg-amber-100 px-1 text-xs">docs/supabase-setup.md</code> para
        criar o projeto, rodar as migrations e preencher o <code className="rounded bg-amber-100 px-1 text-xs">.env.local</code>.
      </p>
      <Link
        href="/produtos"
        className="mt-4 inline-block text-sm font-medium text-brand hover:underline"
      >
        Continuar navegando no catálogo demo
      </Link>
    </div>
  );
}

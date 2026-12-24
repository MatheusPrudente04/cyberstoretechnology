import { getAdminSession } from "@/lib/auth/admin";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { supabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config";
import { getCatalogSource } from "@/lib/data/catalog";

export const metadata = { title: "Configurações" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 px-4 py-3 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className={`text-grafite ${mono ? "font-mono text-xs" : "font-medium"}`}>{value}</span>
    </div>
  );
}

export default async function AdminConfiguracoesPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const session = await getAdminSession();
  const source = await getCatalogSource();

  let host = "—";
  try {
    host = supabaseConfig.url ? new URL(supabaseConfig.url).host : "—";
  } catch {
    host = "URL inválida";
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-grafite">Configurações</h1>
      <p className="mt-1 text-sm text-gray-500">
        Status real do ambiente desta instância.
      </p>

      <section className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 bg-gray-light px-4 py-3">
          <h2 className="text-sm font-semibold text-grafite">Ambiente</h2>
        </div>
        <div className="divide-y divide-gray-100">
          <Row
            label="Supabase"
            value={isSupabaseConfigured() ? `Conectado (${host})` : "Não configurado"}
          />
          <Row label="Fonte do catálogo" value={source === "supabase" ? "Postgres (banco real)" : "Dados demo (desenvolvimento)"} />
          <Row label="Sessão" value={session?.email ?? "—"} />
          <Row label="Papel de acesso" value={session?.role ?? "—"} />
          <Row label="Fase atual" value="3 concluída (código) · 4 em execução" />
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-grafite">O que vem por aqui</h2>
        <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-gray-500">
          <li>Nome da loja, frete e prazos — Fase 5 (Checkout)</li>
          <li>Cupons de desconto — Fase 5</li>
          <li>Credenciais de e-mail (Resend) — Fase 8</li>
          <li>Parâmetros de segurança e auditoria — Fase 9</li>
        </ul>
        <p className="mt-4 text-xs text-gray-400">
          Nenhuma chave secreta é exibida nesta tela — apenas status. Chaves ficam em
          <code className="mx-1 rounded bg-gray-100 px-1">.env.local</code>
          (fora do repositório).
        </p>
      </section>
    </div>
  );
}

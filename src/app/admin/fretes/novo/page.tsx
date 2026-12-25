import Link from "next/link";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { RateForm } from "@/components/admin/rate-form";

export const metadata = { title: "Nova tarifa de frete" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default function AdminNovaTarifaPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/fretes" className="text-sm font-medium text-brand hover:underline">
          ← Voltar para fretes
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-grafite">Nova tarifa de frete</h1>
      </div>
      <RateForm />
    </div>
  );
}

import Link from "next/link";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { CouponForm } from "@/components/admin/coupon-form";

export const metadata = { title: "Novo cupom" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default function AdminNovoCupomPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/cupons" className="text-sm font-medium text-brand hover:underline">
          ← Voltar para cupons
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-grafite">Novo cupom</h1>
      </div>
      <CouponForm />
    </div>
  );
}

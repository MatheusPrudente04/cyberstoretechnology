import Link from "next/link";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Package, Tags, Users, ShoppingCart, Truck, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { adminStats } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Package;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-1 text-2xl font-bold text-grafite">{value}</p>
          {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export default async function AdminDashboard() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const stats = await adminStats();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-grafite">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Números reais do banco — atualizados a cada visita.
          </p>
        </div>
        <Link href="/admin/produtos/novo" className={cn(buttonVariants({ size: "sm" }), "inline-flex")}>
          <Plus className="h-4 w-4" />
          Novo produto
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={Package}
          label="Produtos"
          value={stats.productsTotal}
          hint={`${stats.productsActive} ativo(s) · ${stats.productsOutOfStock} sem estoque`}
        />
        <StatCard icon={Tags} label="Categorias" value={stats.categoriesTotal} />
        <StatCard icon={Users} label="Clientes" value={stats.customersTotal} />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-4 p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-400">
              <ShoppingCart className="h-5 w-5" />
            </span>
            <div>
              <p className="font-medium text-grafite">Pedidos</p>
              <p className="mt-1 text-sm text-gray-500">
                A tabela de pedidos será criada na <strong>Fase 5</strong> (checkout) e ligada aos
                pagamentos na Fase 6. Não exibimos pedidos de demonstração.
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-4 p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-400">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <p className="font-medium text-grafite">Fornecedores</p>
              <p className="mt-1 text-sm text-gray-500">
                Fornecedores e dropshipping chegam na <strong>Fase 7</strong>, com adapters de API
                e fallback manual documentado.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

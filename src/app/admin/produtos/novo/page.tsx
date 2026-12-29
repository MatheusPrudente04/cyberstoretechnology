import { ProductForm } from "@/components/admin/product-form";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { adminListCategories } from "@/lib/data/admin";

export const metadata = { title: "Novo produto" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default async function NovoProdutoPage() {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const categories = await adminListCategories();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-grafite">Novo produto</h1>
      <p className="mt-1 text-sm text-gray-500">
        Os valores são gravados em centavos no banco (nunca em ponto flutuante).
      </p>
      <div className="mt-6">
        <ProductForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
      </div>
    </div>
  );
}

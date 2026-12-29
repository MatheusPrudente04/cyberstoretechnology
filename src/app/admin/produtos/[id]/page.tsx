import { notFound } from "next/navigation";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ProductForm } from "@/components/admin/product-form";
import { adminGetProduct, adminListCategories } from "@/lib/data/admin";

export const metadata = { title: "Editar produto" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default async function EditarProdutoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const { id } = await params;
  const [product, categories] = await Promise.all([adminGetProduct(id), adminListCategories()]);
  if (!product) notFound();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-grafite">Editar produto</h1>
      <p className="mt-1 text-sm text-gray-500">{product.name}</p>
      <div className="mt-6">
        <ProductForm
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          product={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            brand: product.brand,
            sku: product.sku,
            categoryId: product.category?.id ?? "",
            priceCents: product.price_cents,
            compareAtCents: product.compare_at_cents,
            costCents: product.cost_cents,
            stock: product.stock,
            weightG: product.weight_g,
            warrantyMonths: product.warranty_months,
            specs: product.specs,
            active: product.active,
            featured: product.featured,
            bestSeller: product.best_seller,
          }}
        />
      </div>
    </div>
  );
}

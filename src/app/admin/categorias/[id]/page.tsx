import { notFound } from "next/navigation";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { CategoryForm } from "@/components/admin/category-form";
import { adminGetCategory } from "@/lib/data/admin";

export const metadata = { title: "Editar categoria" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default async function EditarCategoriaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Segmento pode ser pré-renderizado sem o layout: o guard é por página.
  if (!isSupabaseConfigured()) {
    return <SupabaseNotConfigured context="conta" />;
  }
  const { id } = await params;
  const category = await adminGetCategory(id);
  if (!category) notFound();

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-grafite">Editar categoria</h1>
      <div className="mt-6">
        <CategoryForm
          category={{
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            position: category.position,
            active: category.active,
          }}
        />
      </div>
    </div>
  );
}

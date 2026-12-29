import { getCategories } from "@/lib/data/catalog";
import { CategoryNavBar } from "@/components/layout/category-nav-bar";

/** Dados das categorias (servidor) → barra interativa (cliente). */
export async function CategoryNav({ activeSlug }: { activeSlug?: string }) {
  const categories = await getCategories();
  return (
    <CategoryNavBar
      items={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      activeSlug={activeSlug}
    />
  );
}

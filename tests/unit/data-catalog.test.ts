import { describe, it, expect } from "vitest";
import {
  getCatalogSource,
  getCategories,
  getBrands,
  getProductBySlug,
  getFeatured,
  getRelated,
  getAllSlugs,
  searchAndFilter,
} from "@/lib/data/catalog";
import { products } from "@/data/catalog";

/**
 * A camada de dados roda aqui SEM Supabase configurado → fallback DEMO.
 * Com credenciais no ambiente, estes mesmos testes passariam a ler o Postgres
 * (a fonte muda, o contrato dos retornos não).
 */
describe("camada de dados do catálogo (fallback demo)", () => {
  it("identifica a fonte como 'demo' sem Supabase configurado", async () => {
    expect(process.env.NEXT_PUBLIC_SUPABASE_URL).toBeUndefined();
    expect(await getCatalogSource()).toBe("demo");
  });

  it("getCategories retorna as categorias demo", async () => {
    const categories = await getCategories();
    expect(categories.length).toBeGreaterThanOrEqual(4);
    expect(categories[0]).toHaveProperty("slug");
    expect(categories[0]).toHaveProperty("name");
  });

  it("getProductBySlug encontra produto existente e devolve undefined para inexistente", async () => {
    const found = await getProductBySlug(products[0].slug);
    expect(found?.slug).toBe(products[0].slug);
    expect(found?.id).toBe(products[0].id);
    expect(await getProductBySlug("slug-que-nao-existe")).toBeUndefined();
  });

  it("getAllSlugs cobre todos os produtos demo", async () => {
    const slugs = await getAllSlugs();
    expect(slugs.length).toBe(products.length);
  });

  it("getFeatured/getBrands/getRelated retornam listas coerentes", async () => {
    const featured = await getFeatured(4);
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.every((p) => p.featured)).toBe(true);

    const brands = await getBrands();
    expect(brands.length).toBeGreaterThan(0);
    expect(new Set(brands).size).toBe(brands.length);

    const related = await getRelated(products[0].slug, 4);
    expect(related.every((p) => p.slug !== products[0].slug)).toBe(true);
  });

  it("searchAndFilter filtra pela primeira categoria", async () => {
    const categories = await getCategories();
    const { items, total } = await searchAndFilter({ categoria: categories[0].slug });
    expect(total).toBeGreaterThan(0);
    expect(items.every((p) => p.categorySlug === categories[0].slug)).toBe(true);
  });
});

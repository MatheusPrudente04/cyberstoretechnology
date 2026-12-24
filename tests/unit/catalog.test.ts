import { describe, it, expect } from "vitest";
import {
  searchAndFilter,
  getProductBySlug,
  getCategories,
  getRelated,
  getBrands,
  products,
  categories,
} from "@/data/catalog";

describe("catálogo (dados demo)", () => {
  it("possui produtos e categorias", () => {
    expect(products.length).toBeGreaterThanOrEqual(10);
    expect(categories.length).toBeGreaterThanOrEqual(4);
  });

  it("todo produto tem preço, sku, slug e estoque válidos", () => {
    for (const p of products) {
      expect(p.priceCents).toBeGreaterThan(0);
      expect(p.sku.length).toBeGreaterThan(0);
      expect(p.slug.length).toBeGreaterThan(0);
      expect(p.stock).toBeGreaterThanOrEqual(0);
      expect(p.categorySlug.length).toBeGreaterThan(0);
    }
  });

  it("NÃO possui campos de avaliação/review (Cap. 5.4 — sem avaliações falsas)", () => {
    for (const p of products) {
      expect("rating" in p).toBe(false);
      expect("reviews" in p).toBe(false);
      expect("reviewCount" in p).toBe(false);
    }
  });

  it("custo é sempre menor que o preço de venda", () => {
    for (const p of products) {
      expect(p.costCents).toBeLessThan(p.priceCents);
    }
  });
});

describe("searchAndFilter", () => {
  it("filtra por texto (q) em nome, marca ou descrição", () => {
    const { items, total } = searchAndFilter({ q: "teclado" });
    expect(total).toBeGreaterThan(0);
    const term = "teclado";
    expect(
      items.every(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.brand.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term),
      ),
    ).toBe(true);
  });

  it("filtra por categoria", () => {
    const slug = categories[0].slug;
    const { items, total } = searchAndFilter({ categoria: slug });
    expect(total).toBeGreaterThan(0);
    expect(items.every((p) => p.categorySlug === slug)).toBe(true);
  });

  it("filtra por marca (marca real do catálogo)", () => {
    const brand = getBrands()[0];
    const { items, total } = searchAndFilter({ marca: brand });
    expect(total).toBeGreaterThan(0);
    expect(items.every((p) => p.brand === brand)).toBe(true);
  });

  it("filtra apenas ofertas quando ofertas=true", () => {
    const { items, total } = searchAndFilter({ ofertas: true });
    expect(total).toBeGreaterThan(0);
    expect(
      items.every(
        (p) => typeof p.compareAtCents === "number" && p.compareAtCents > p.priceCents,
      ),
    ).toBe(true);
  });

  it("ordena por menor preço", () => {
    const { items } = searchAndFilter({ ordem: "menor-preco" });
    const prices = items.map((p) => p.priceCents);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("ordena por maior preço", () => {
    const { items } = searchAndFilter({ ordem: "maior-preco" });
    const prices = items.map((p) => p.priceCents);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  it("pagina em blocos de 8 sem sobreposição e com totalPages correto", () => {
    const first = searchAndFilter({ page: 1 });
    const second = searchAndFilter({ page: 2 });
    expect(first.items.length).toBeLessThanOrEqual(8);
    expect(first.totalPages).toBe(Math.max(1, Math.ceil(first.total / 8)));
    expect(second.items.length).toBeGreaterThan(0);
    const ids1 = first.items.map((p) => p.id);
    const ids2 = second.items.map((p) => p.id);
    expect(ids1.some((id) => ids2.includes(id))).toBe(false);
  });

  it("busca sem resultados retorna lista vazia", () => {
    const { items, total } = searchAndFilter({ q: "xyz-inexistente-123" });
    expect(items).toEqual([]);
    expect(total).toBe(0);
  });
});

describe("consultas por produto", () => {
  it("getProductBySlug encontra produto existente", () => {
    const p = getProductBySlug(products[0].slug);
    expect(p?.id).toBe(products[0].id);
  });

  it("getProductBySlug retorna undefined para slug inexistente", () => {
    expect(getProductBySlug("nao-existe")).toBeUndefined();
  });

  it("getRelated exclui o próprio produto", () => {
    const related = getRelated(products[0].slug, 4);
    expect(related.every((p) => p.slug !== products[0].slug)).toBe(true);
    expect(related.length).toBeLessThanOrEqual(4);
  });

  it("getBrands retorna marcas distintas", () => {
    const brands = getBrands();
    expect(brands.length).toBeGreaterThan(0);
    expect(new Set(brands).size).toBe(brands.length);
  });

  it("getCategories retorna categorias com slug e descrição", () => {
    for (const c of getCategories()) {
      expect(c.slug.length).toBeGreaterThan(0);
      expect(c.description.length).toBeGreaterThan(0);
    }
  });
});

import { describe, it, expect } from "vitest";
import {
  adminProductFormSchema,
  adminProductApiSchema,
  adminCategoryFormSchema,
  adminCategoryApiSchema,
} from "@/lib/validations/product";
import { parseBRLToCents, fromCents } from "@/lib/utils";

const UUID = "550e8400-e29b-41d4-a716-446655440000";

describe("parseBRLToCents", () => {
  it("converte os formatos aceitos", () => {
    expect(parseBRLToCents("129,90")).toBe(12990);
    expect(parseBRLToCents("1.299,90")).toBe(129990);
    expect(parseBRLToCents("129")).toBe(12900);
    expect(parseBRLToCents("129.99")).toBe(12999);
    expect(parseBRLToCents("  79,5 ")).toBe(7950);
  });
});

describe("adminProductFormSchema", () => {
  const valid = {
    name: "Fone Bluetooth Pro X",
    slug: "fone-bluetooth-pro-x",
    description: "Ótimo fone.",
    brand: "SoundMax",
    sku: "SM-001",
    categoryId: UUID,
    priceBRL: "129,90",
    compareAtBRL: "159,90",
    costBRL: "79",
    stock: "25",
    weightG: "240",
    warrantyMonths: "12",
    specsJson: '{"Conexão": "Bluetooth 5.3"}',
    active: true,
    featured: false,
    bestSeller: false,
  };

  it("aceita dados válidos", () => {
    expect(adminProductFormSchema.safeParse(valid).success).toBe(true);
  });

  it("aceita campos opcionais de preço vazios", () => {
    const r = adminProductFormSchema.safeParse({
      ...valid,
      compareAtBRL: "",
      costBRL: "",
      specsJson: "",
    });
    expect(r.success).toBe(true);
  });

  it("rejeita preço com formato inválido", () => {
    const r = adminProductFormSchema.safeParse({ ...valid, priceBRL: "abc" });
    expect(r.success).toBe(false);
  });

  it("rejeita slug inválido", () => {
    const r = adminProductFormSchema.safeParse({ ...valid, slug: "Slug Errado!" });
    expect(r.success).toBe(false);
  });

  it("rejeita categoryId que não é UUID", () => {
    const r = adminProductFormSchema.safeParse({ ...valid, categoryId: "123" });
    expect(r.success).toBe(false);
  });

  it("rejeita garantia acima de 120 meses", () => {
    const r = adminProductFormSchema.safeParse({ ...valid, warrantyMonths: "121" });
    expect(r.success).toBe(false);
  });

  it("rejeita specsJson que não é objeto de strings", () => {
    const r1 = adminProductFormSchema.safeParse({ ...valid, specsJson: "[1,2]" });
    const r2 = adminProductFormSchema.safeParse({ ...valid, specsJson: '{"a": 1}' });
    const r3 = adminProductFormSchema.safeParse({ ...valid, specsJson: "{quebrado" });
    expect(r1.success).toBe(false);
    expect(r2.success).toBe(false);
    expect(r3.success).toBe(false);
  });
});

describe("adminProductApiSchema (servidor)", () => {
  const valid = {
    name: "Fone Bluetooth Pro X",
    slug: "fone-bluetooth-pro-x",
    description: "",
    brand: "SoundMax",
    sku: "SM-001",
    categoryId: UUID,
    priceCents: 12990,
    compareAtCents: 15990,
    costCents: 7900,
    stock: 25,
    weightG: 240,
    warrantyMonths: 12,
    specs: { Conexão: "Bluetooth 5.3" },
    active: true,
    featured: false,
    bestSeller: false,
  };

  it("aceita payload válido", () => {
    expect(adminProductApiSchema.safeParse(valid).success).toBe(true);
  });

  it("rejeita preço em ponto flutuante ou negativo", () => {
    expect(adminProductApiSchema.safeParse({ ...valid, priceCents: 129.9 }).success).toBe(false);
    expect(adminProductApiSchema.safeParse({ ...valid, priceCents: -1 }).success).toBe(false);
    expect(adminProductApiSchema.safeParse({ ...valid, priceCents: 0 }).success).toBe(false);
  });

  it("aceita compareAtCents nulo (sem promoção)", () => {
    expect(
      adminProductApiSchema.safeParse({ ...valid, compareAtCents: null, costCents: null })
        .success,
    ).toBe(true);
  });

  it("rejeita specs que não é record<string,string>", () => {
    expect(adminProductApiSchema.safeParse({ ...valid, specs: { a: 1 } }).success).toBe(false);
  });
});

describe("schemas de categoria", () => {
  const validForm = {
    name: "Fones de ouvido",
    slug: "fones-de-ouvido",
    description: "Headphones.",
    position: "0",
    active: true,
  };

  it("form aceita dados válidos e rejeita slug com espaços", () => {
    expect(adminCategoryFormSchema.safeParse(validForm).success).toBe(true);
    expect(
      adminCategoryFormSchema.safeParse({ ...validForm, slug: "fones de ouvido" }).success,
    ).toBe(false);
  });

  it("api aceita position numérica inteira", () => {
    const ok = adminCategoryApiSchema.safeParse({
      name: "Fones",
      slug: "fones",
      description: "",
      position: 2,
      active: true,
    });
    expect(ok.success).toBe(true);
    const bad = adminCategoryApiSchema.safeParse({
      name: "Fones",
      slug: "fones",
      description: "",
      position: 1.5,
      active: true,
    });
    expect(bad.success).toBe(false);
  });
});

describe("fromCents (ida e volta com parseBRLToCents)", () => {
  it("roundtrip de centavos para input de reais", () => {
    expect(fromCents(12990)).toBe(129.9);
    expect(parseBRLToCents(fromCents(12990).toFixed(2).replace(".", ","))).toBe(12990);
  });
});

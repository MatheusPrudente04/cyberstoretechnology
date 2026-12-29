import { describe, it, expect } from "vitest";
import {
  cn,
  formatBRL,
  toCents,
  fromCents,
  formatCEP,
  slugify,
} from "@/lib/utils";

describe("cn", () => {
  it("mescla classes e resolve conflitos do tailwind", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-red-500", false && "hidden", "font-bold")).toBe(
      "text-red-500 font-bold",
    );
  });
});

describe("formatação monetária (centavos)", () => {
  it("formata centavos para BRL", () => {
    expect(formatBRL(12990)).toBe("R$\u00a0129,90");
  });
  it("converte reais -> centavos sem float", () => {
    expect(toCents(129.9)).toBe(12990);
  });
  it("converte centavos -> reais", () => {
    expect(fromCents(12990)).toBe(129.9);
  });
});

describe("formatCEP", () => {
  it("aplica máscara 00000-000", () => {
    expect(formatCEP("12345678")).toBe("12345-678");
  });
});

describe("slugify", () => {
  it("normaliza acentos e espaços para pt-BR", () => {
    expect(slugify("Fones de Ouvido Bluetooth!")).toBe(
      "fones-de-ouvido-bluetooth",
    );
  });
});

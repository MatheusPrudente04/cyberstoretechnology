import { describe, it, expect } from "vitest";
import {
  addressFieldsSchema,
  checkoutQuoteSchema,
  checkoutOrderSchema,
  checkoutItemSchema,
  parseCouponForm,
  parseRateForm,
} from "@/lib/validations/sales";

const validItem = { product_id: "11111111-1111-4111-8111-111111111111", quantity: 2 };

const validAddress = {
  recipient: "Maria Silva",
  street: "Rua das Flores",
  street_number: "42",
  complement: "",
  district: "Centro",
  city: "São Paulo",
  state: "sp",
};

describe("addressFieldsSchema", () => {
  it("aceita endereço válido e normaliza UF para maiúsculas", () => {
    const parsed = addressFieldsSchema.parse(validAddress);
    expect(parsed.state).toBe("SP");
  });

  it("rejeita UF com menos de 2 letras", () => {
    const result = addressFieldsSchema.safeParse({ ...validAddress, state: "S" });
    expect(result.success).toBe(false);
  });

  it("rejeita recipient/city curtos", () => {
    expect(addressFieldsSchema.safeParse({ ...validAddress, recipient: "A" }).success).toBe(false);
    expect(addressFieldsSchema.safeParse({ ...validAddress, city: "A" }).success).toBe(false);
  });
});

describe("checkoutQuoteSchema / checkoutOrderSchema", () => {
  it("normaliza CEP com máscara", () => {
    const parsed = checkoutQuoteSchema.parse({
      items: [validItem],
      cep: "01310-100",
      coupon: null,
    });
    expect(parsed.cep).toBe("01310100");
  });

  it("rejeita CEP com menos de 8 dígitos", () => {
    const result = checkoutQuoteSchema.safeParse({ items: [validItem], cep: "0131-100" });
    expect(result.success).toBe(false);
  });

  it("rejeita carrinho vazio", () => {
    expect(checkoutQuoteSchema.safeParse({ items: [], cep: "01310100" }).success).toBe(false);
  });

  it("rejeita quantidade zero ou negativa", () => {
    expect(checkoutItemSchema.safeParse({ ...validItem, quantity: 0 }).success).toBe(false);
    expect(checkoutItemSchema.safeParse({ ...validItem, quantity: -1 }).success).toBe(false);
  });

  it("rejeita product_id que não é UUID", () => {
    expect(checkoutItemSchema.safeParse({ product_id: "abc", quantity: 1 }).success).toBe(false);
  });

  it("pedido exige endereço completo", () => {
    const result = checkoutOrderSchema.safeParse({
      items: [validItem],
      address: { ...validAddress, street_number: "" },
      cep: "01310100",
    });
    expect(result.success).toBe(false);
  });

  it("pedido válido passa", () => {
    const result = checkoutOrderSchema.safeParse({
      items: [validItem, { ...validItem, quantity: 1, variant: "Preto" }],
      address: validAddress,
      cep: "01310100",
      coupon: "BEMVINDO10",
    });
    expect(result.success).toBe(true);
  });
});

describe("parseCouponForm", () => {
  const base = { code: "teste10", type: "percent", value: "10" };

  it("percentual inteiro válido + código em maiúsculas", () => {
    const r = parseCouponForm(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toEqual({
        code: "TESTE10",
        type: "percent",
        value: 10,
        min_order_cents: null,
        max_redemptions: null,
        expires_at: null,
      });
    }
  });

  it("percentual fora de 1–100 rejeitado", () => {
    expect(parseCouponForm({ ...base, value: "150" }).ok).toBe(false);
    expect(parseCouponForm({ ...base, value: "0" }).ok).toBe(false);
    expect(parseCouponForm({ ...base, value: "abc" }).ok).toBe(false);
  });

  it("cupom fixo converte R$ → centavos", () => {
    const r = parseCouponForm({ code: "fixo50", type: "fixed", value: "50,00" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.value).toBe(5000);
  });

  it("valor fixo inválido rejeitado", () => {
    expect(parseCouponForm({ code: "fixo", type: "fixed", value: "abc" }).ok).toBe(false);
    expect(parseCouponForm({ code: "fixo", type: "fixed", value: "0" }).ok).toBe(false);
  });

  it("campos opcionais vazios viram null", () => {
    const r = parseCouponForm({ ...base, min_order: "", max_redemptions: "", expires_at: "" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.min_order_cents).toBeNull();
      expect(r.data.max_redemptions).toBeNull();
      expect(r.data.expires_at).toBeNull();
    }
  });

  it("pedido mínimo e limite de usos convertidos", () => {
    const r = parseCouponForm({
      ...base,
      min_order: "200,00",
      max_redemptions: "50",
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.min_order_cents).toBe(20000);
      expect(r.data.max_redemptions).toBe(50);
    }
  });

  it("data no passado rejeitada", () => {
    const r = parseCouponForm({ ...base, expires_at: "2020-01-01T00:00" });
    expect(r.ok).toBe(false);
  });

  it("código com caracteres inválidos rejeitado", () => {
    expect(parseCouponForm({ ...base, code: "a b" }).ok).toBe(false);
    expect(parseCouponForm({ ...base, code: "ab" }).ok).toBe(false);
  });
});

describe("parseRateForm", () => {
  const base = {
    cep_start: "01000000",
    cep_end: "19999999",
    base: "19,90",
    per_kg: "3,90",
    estimated_days: "3",
    active: true,
  };

  it("tarifa válida converte R$ → centavos", () => {
    const r = parseRateForm(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.base_cents).toBe(1990);
      expect(r.data.per_kg_cents).toBe(390);
      expect(r.data.estimated_days).toBe(3);
      expect(r.data.active).toBe(true);
    }
  });

  it("faixa invertida rejeitada", () => {
    expect(parseRateForm({ ...base, cep_start: "99999999", cep_end: "01000000" }).ok).toBe(false);
  });

  it("CEP com menos de 8 dígitos rejeitado", () => {
    expect(parseRateForm({ ...base, cep_start: "1310100" }).ok).toBe(false);
  });

  it("tarifa base zerada/inválida rejeitada", () => {
    expect(parseRateForm({ ...base, base: "0" }).ok).toBe(false);
    expect(parseRateForm({ ...base, base: "abc" }).ok).toBe(false);
  });

  it("prazo vazio vira null; prazo fora de 1–60 rejeitado", () => {
    const empty = parseRateForm({ ...base, estimated_days: "" });
    expect(empty.ok).toBe(true);
    if (empty.ok) expect(empty.data.estimated_days).toBeNull();

    expect(parseRateForm({ ...base, estimated_days: "99" }).ok).toBe(false);
    expect(parseRateForm({ ...base, estimated_days: "0" }).ok).toBe(false);
  });

  it("tarifa inativa aceita (active=false)", () => {
    const r = parseRateForm({ ...base, active: false });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.active).toBe(false);
  });
});

import { z } from "zod";
import { parseBRLToCents } from "@/lib/utils";

/**
 * Validações da Fase 5 (checkout, pedidos e ferramentas de vendas do admin).
 *
 * Regras de ouro: valores em centavos (inteiros) e o SERVIDOR (funções SQL
 * `quote_order` / `create_order`) é a autoridade final sobre dinheiro.
 * Os schemas daqui validam a FORMA; o banco recalcula o VALOR.
 */

/** CEP aceito com ou sem máscara; normalizado para 8 dígitos. */
const cepSchema = z
  .string()
  .transform((value) => value.replace(/\D/g, ""))
  .pipe(z.string().length(8, "CEP deve conter 8 dígitos."));

/** Endereço de entrega (espelha as colunas do pedido + addresses). */
export const addressFieldsSchema = z.object({
  recipient: z.string().min(2, "Informe quem recebe.").max(120),
  street: z.string().min(2, "Informe o endereço.").max(160),
  street_number: z.string().min(1, "Informe o número.").max(20),
  complement: z.string().max(80).optional().or(z.literal("")),
  district: z.string().max(80).optional().or(z.literal("")),
  city: z.string().min(2, "Informe a cidade.").max(80),
  state: z
    .string()
    .length(2, "UF com 2 letras.")
    .transform((value) => value.toUpperCase()),
});

/** Formulário de checkout (endereço + CEP + cupom). */
export const checkoutFormSchema = addressFieldsSchema.extend({
  cep: cepSchema,
  coupon: z.string().max(32).optional().or(z.literal("")),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

/** Item de carrinho enviado ao servidor — SEM preço: o servidor calcula. */
export const checkoutItemSchema = z.object({
  product_id: z.string().uuid("Item com produto inválido."),
  quantity: z.number().int().min(1, "Quantidade mínima 1.").max(100, "Quantidade máxima 100."),
  variant: z.string().max(60).nullish(),
});

export type CheckoutItemInput = z.infer<typeof checkoutItemSchema>;

/** POST /api/checkout/quote */
export const checkoutQuoteSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "Carrinho vazio.").max(50, "Carrinho grande demais."),
  cep: cepSchema,
  coupon: z.string().max(32).nullish(),
});

/** POST /api/orders */
export const checkoutOrderSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "Carrinho vazio.").max(50, "Carrinho grande demais."),
  address: addressFieldsSchema,
  cep: cepSchema,
  coupon: z.string().max(32).nullish(),
});

/* ------------------------------------------------------------------ */
/* Resposta da cotação (espelha o JSON devolvido por quote_order)      */
/* ------------------------------------------------------------------ */

export type QuoteFreight = {
  available: boolean;
  cep: string;
  freight_cents: number | null;
  estimated_days: number | null;
  message: string | null;
};

export type QuoteCoupon = {
  valid: boolean;
  code: string | null;
  type: string | null;
  value: number | null;
  discount_cents: number;
  message: string;
};

export type QuoteItem = {
  product_id: string;
  name: string;
  slug: string;
  variant: string | null;
  quantity: number;
  unit_price_cents: number;
  line_total_cents: number;
  weight_g: number;
  stock_ok: boolean;
  image_url: string | null;
};

export type QuoteResult = {
  subtotal_cents: number;
  freight_cents: number;
  discount_cents: number;
  total_cents: number;
  weight_g: number;
  freight: QuoteFreight;
  coupon: QuoteCoupon;
  items: QuoteItem[];
};

/* ------------------------------------------------------------------ */
/* Formulários do admin: cupons e tarifas de frete                     */
/* ------------------------------------------------------------------ */

/** RHF-friendly: tudo string/boolean na entrada; parsing no submit. */
export const couponFormSchema = z.object({
  code: z.string().min(3, "Mínimo 3 caracteres.").max(32, "Máximo 32 caracteres."),
  type: z.enum(["percent", "fixed"]),
  value: z.string().min(1, "Informe o valor."),
  min_order: z.string().optional().or(z.literal("")),
  max_redemptions: z.string().optional().or(z.literal("")),
  expires_at: z.string().optional().or(z.literal("")),
});

export type CouponFormValues = z.infer<typeof couponFormSchema>;

export type CouponPayload = {
  code: string;
  type: "percent" | "fixed";
  value: number;
  min_order_cents: number | null;
  max_redemptions: number | null;
  expires_at: string | null;
};

/**
 * Valida e converte o formulário de cupom para o payload da API.
 * percent → inteiro 1–100 | fixed → centavos via parseBRLToCents.
 */
export function parseCouponForm(
  input: unknown,
): { ok: true; data: CouponPayload } | { ok: false; error: string } {
  const parsed = couponFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const raw = parsed.data;

  const code = raw.code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
    return { ok: false, error: "Código: use de 3 a 32 caracteres (letras, números, _ ou -)." };
  }

  let value: number;
  if (raw.type === "percent") {
    if (!/^\d+$/.test(raw.value.trim())) {
      return { ok: false, error: "Percentual deve ser um número inteiro (ex.: 10)." };
    }
    value = Number(raw.value);
    if (value < 1 || value > 100) {
      return { ok: false, error: "Percentual deve estar entre 1 e 100." };
    }
  } else {
    value = parseBRLToCents(raw.value);
    if (!Number.isFinite(value) || value < 1) {
      return { ok: false, error: "Valor inválido (ex.: 50,00)." };
    }
  }

  let minOrder: number | null = null;
  if (raw.min_order && raw.min_order.trim() !== "") {
    minOrder = parseBRLToCents(raw.min_order);
    if (!Number.isFinite(minOrder) || minOrder < 0) {
      return { ok: false, error: "Pedido mínimo inválido (ex.: 200,00)." };
    }
  }

  let maxRedemptions: number | null = null;
  if (raw.max_redemptions && raw.max_redemptions.trim() !== "") {
    if (!/^\d+$/.test(raw.max_redemptions.trim())) {
      return { ok: false, error: "Limite de usos deve ser um número inteiro." };
    }
    maxRedemptions = Number(raw.max_redemptions);
    if (maxRedemptions < 1) {
      return { ok: false, error: "Limite de usos deve ser no mínimo 1." };
    }
  }

  let expiresAt: string | null = null;
  if (raw.expires_at && raw.expires_at.trim() !== "") {
    const date = new Date(raw.expires_at);
    if (Number.isNaN(date.getTime())) {
      return { ok: false, error: "Data de validade inválida." };
    }
    if (date.getTime() <= Date.now()) {
      return { ok: false, error: "Data de validade deve estar no futuro." };
    }
    expiresAt = date.toISOString();
  }

  return {
    ok: true,
    data: {
      code,
      type: raw.type,
      value,
      min_order_cents: minOrder,
      max_redemptions: maxRedemptions,
      expires_at: expiresAt,
    },
  };
}

/** Formulário de tarifa de frete (faixa de CEP). */
export const rateFormSchema = z.object({
  cep_start: z.string().regex(/^\d{8}$/, "CEP inicial com 8 dígitos."),
  cep_end: z.string().regex(/^\d{8}$/, "CEP final com 8 dígitos."),
  base: z.string().min(1, "Informe a tarifa base."),
  per_kg: z.string().min(1, "Informe o valor por kg."),
  estimated_days: z.string().optional().or(z.literal("")),
  active: z.boolean(),
});

export type RateFormValues = z.infer<typeof rateFormSchema>;

export type RatePayload = {
  cep_start: string;
  cep_end: string;
  base_cents: number;
  per_kg_cents: number;
  estimated_days: number | null;
  active: boolean;
};

/** Valida e converte o formulário de tarifa (R$ → centavos). */
export function parseRateForm(
  input: unknown,
): { ok: true; data: RatePayload } | { ok: false; error: string } {
  const parsed = rateFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const raw = parsed.data;

  if (raw.cep_start > raw.cep_end) {
    return { ok: false, error: "Faixa inválida: CEP inicial maior que o final." };
  }

  const base = parseBRLToCents(raw.base);
  if (!Number.isFinite(base) || base < 1) {
    return { ok: false, error: "Tarifa base inválida (ex.: 19,90)." };
  }
  const perKg = parseBRLToCents(raw.per_kg);
  if (!Number.isFinite(perKg) || perKg < 0) {
    return { ok: false, error: "Valor por kg inválido (ex.: 3,90)." };
  }

  let days: number | null = null;
  if (raw.estimated_days && raw.estimated_days.trim() !== "") {
    if (!/^\d+$/.test(raw.estimated_days.trim())) {
      return { ok: false, error: "Prazo deve ser um número inteiro de dias." };
    }
    days = Number(raw.estimated_days);
    if (days < 1 || days > 60) {
      return { ok: false, error: "Prazo deve estar entre 1 e 60 dias." };
    }
  }

  return {
    ok: true,
    data: {
      cep_start: raw.cep_start,
      cep_end: raw.cep_end,
      base_cents: base,
      per_kg_cents: perKg,
      estimated_days: days,
      active: raw.active,
    },
  };
}

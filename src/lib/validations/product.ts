import { z } from "zod";

/**
 * Validações de domínio com Zod (Cap. 3.1 / 3.2).
 * Toda entrada do servidor deve ser validada aqui antes de tocar o banco.
 */

/** Centavos inteiros não negativos. */
export const centsSchema = z.number().int().nonnegative();

/** Schema base de produto — fundação para o módulo de catálogo (Cap. 6). */
export const productBaseSchema = z.object({
  name: z.string().min(2, "Nome muito curto").max(160),
  slug: z
    .string()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Slug deve conter apenas a-z, 0-9 e hífen"),
  description: z.string().max(5000).optional().default(""),
  priceCents: centsSchema,
  compareAtCents: centsSchema.optional(),
  costCents: centsSchema.optional(),
  sku: z.string().max(64).optional(),
  active: z.boolean().default(true),
});

export type ProductBase = z.infer<typeof productBaseSchema>;

/**
 * Formulário de produto no painel admin (Fase 4).
 * Campos monetários/textuais no formato digitado pelo usuário;
 * a conversão para centavos acontece no envio (parseBRLToCents).
 */
const brlField = z
  .string()
  .optional()
  .refine((v) => !v || /^\d{1,8}([.,]\d{1,2})?$/.test(v), "Ex.: 129 ou 129,90");

const intField = (label: string, max: number) =>
  z
    .string()
    .regex(/^\d{1,7}$/, `${label}: número inteiro ≥ 0`)
    .refine((v) => Number(v) <= max, `${label}: máx. ${max}`);

export const adminProductFormSchema = z.object({
  name: z.string().min(2, "Nome muito curto").max(160, "Máx. 160 caracteres"),
  slug: z
    .string()
    .min(2, "Slug muito curto")
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Use apenas a-z, 0-9 e hífen"),
  description: z.string().max(5000),
  brand: z.string().min(1, "Informe a marca").max(80),
  sku: z.string().min(1, "Informe o SKU").max(64),
  categoryId: z.uuid("Selecione a categoria"),
  priceBRL: z
    .string()
    .min(1, "Informe o preço")
    .regex(/^\d{1,8}([.,]\d{1,2})?$/, "Ex.: 129 ou 129,90"),
  compareAtBRL: brlField.refine((v) => !v || Number(String(v).replace(",", ".")) > 0, {
    message: "Preço maior que zero",
  }),
  costBRL: brlField,
  stock: intField("Estoque", 9999999),
  weightG: intField("Peso (g)", 9999999),
  warrantyMonths: intField("Garantia (meses)", 120),
  specsJson: z
    .string()
    .optional()
    .refine(
      (v) => {
        if (!v || !v.trim()) return true;
        try {
          const parsed: unknown = JSON.parse(v);
          return (
            typeof parsed === "object" &&
            parsed !== null &&
            !Array.isArray(parsed) &&
            Object.values(parsed).every((x) => typeof x === "string")
          );
        } catch {
          return false;
        }
      },
      'JSON inválido — ex.: {"Cor": "Preto"}',
    ),
  active: z.boolean(),
  featured: z.boolean(),
  bestSeller: z.boolean(),
});

export type AdminProductForm = z.infer<typeof adminProductFormSchema>;

/** Payload que o servidor aceita em POST/PATCH de produto (nunca confiar no cliente). */
export const adminProductApiSchema = z.object({
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(180).regex(/^[a-z0-9-]+$/),
  description: z.string().max(5000).default(""),
  brand: z.string().min(1).max(80),
  sku: z.string().min(1).max(64),
  categoryId: z.uuid(),
  priceCents: z.number().int().positive("Preço deve ser maior que zero"),
  compareAtCents: z.number().int().positive().nullable().optional(),
  costCents: z.number().int().nonnegative().nullable().optional(),
  stock: z.number().int().min(0),
  weightG: z.number().int().min(0),
  warrantyMonths: z.number().int().min(0).max(120),
  specs: z.record(z.string(), z.string()),
  active: z.boolean(),
  featured: z.boolean(),
  bestSeller: z.boolean(),
});

export type AdminProductApi = z.infer<typeof adminProductApiSchema>;

/** Formulário de categoria no painel admin. */
export const adminCategoryFormSchema = z.object({
  name: z.string().min(2, "Nome muito curto").max(80),
  slug: z
    .string()
    .min(2, "Slug muito curto")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use apenas a-z, 0-9 e hífen"),
  description: z.string().max(300),
  position: z.string().regex(/^\d{1,4}$/, "Número inteiro ≥ 0"),
  active: z.boolean(),
});

export type AdminCategoryForm = z.infer<typeof adminCategoryFormSchema>;

export const adminCategoryApiSchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  description: z.string().max(300).default(""),
  position: z.number().int().min(0),
  active: z.boolean(),
});

export type AdminCategoryApi = z.infer<typeof adminCategoryApiSchema>;

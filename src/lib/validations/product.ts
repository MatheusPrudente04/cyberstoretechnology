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

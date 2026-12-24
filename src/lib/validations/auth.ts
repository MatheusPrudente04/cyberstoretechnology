import { z } from "zod";

/**
 * Validações de autenticação (Fase 3) — Cap. 3.1/3.2.
 * Toda entrada de API é validada aqui ANTES de tocar no Supabase Auth.
 * As mensagens ficam em pt-BR e são exibidas nos formulários.
 */

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("E-mail inválido").max(254, "E-mail muito longo"));

const passwordField = z
  .string()
  .min(8, "A senha deve ter no mínimo 8 caracteres")
  .max(72, "A senha deve ter no máximo 72 caracteres");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Informe a senha").max(72),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "Nome muito curto").max(80, "Nome muito longo").trim(),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não conferem",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

import { describe, it, expect } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validations/auth";

describe("loginSchema", () => {
  it("aceita credenciais válidas", () => {
    const result = loginSchema.safeParse({
      email: "cliente@cyberstore.com.br",
      password: "senha-segura-123",
    });
    expect(result.success).toBe(true);
  });

  it("rejeita e-mail inválido", () => {
    const result = loginSchema.safeParse({ email: "nao-e-email", password: "12345678" });
    expect(result.success).toBe(false);
  });

  it("rejeita senha vazia", () => {
    const result = loginSchema.safeParse({ email: "a@b.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  const valid = {
    name: "Maria Silva",
    email: "maria@example.com",
    password: "senha-forte-1",
    confirmPassword: "senha-forte-1",
  };

  it("aceita dados válidos", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("normaliza o e-mail (trim + minúsculas)", () => {
    const result = registerSchema.safeParse({
      ...valid,
      email: "  MARIA@EXAMPLE.COM ",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("maria@example.com");
  });

  it("rejeita senhas diferentes", () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: "outra-senha-1" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("confirmPassword"))).toBe(true);
    }
  });

  it("exige senha com no mínimo 8 caracteres", () => {
    const result = registerSchema.safeParse({ ...valid, password: "curta1", confirmPassword: "curta1" });
    expect(result.success).toBe(false);
  });

  it("rejeita nome muito curto", () => {
    const result = registerSchema.safeParse({ ...valid, name: "A" });
    expect(result.success).toBe(false);
  });

  it("rejeita e-mail longo demais", () => {
    const result = registerSchema.safeParse({ ...valid, email: `${"x".repeat(250)}@b.com` });
    expect(result.success).toBe(false);
  });
});

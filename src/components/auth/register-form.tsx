"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, authInputCls } from "./form-ui";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

export function RegisterForm() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(values: RegisterInput) {
    setApiError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        user?: { id: string };
      };
      if (!res.ok) {
        setApiError(data.error ?? "Não foi possível criar a conta.");
        return;
      }
      // Conta com e-mail de confirmação ainda não tem sessão.
      if (data.user) {
        setSuccess(data.message ?? "Conta criada!");
        return;
      }
      router.push("/conta");
      router.refresh();
    } catch {
      setApiError("Falha de conexão. Verifique sua rede.");
    }
  }

  if (success) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
        <p className="font-medium">{success}</p>
        <a href="/login" className="mt-2 inline-block font-medium text-brand hover:underline">
          Ir para o login
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {apiError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {apiError}
        </div>
      )}

      <Field label="Nome" error={errors.name?.message}>
        <input
          type="text"
          autoComplete="name"
          placeholder="Seu nome"
          className={authInputCls}
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
      </Field>

      <Field label="E-mail" error={errors.email?.message}>
        <input
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          className={authInputCls}
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
      </Field>

      <Field label="Senha" error={errors.password?.message}>
        <input
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          className={authInputCls}
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
      </Field>

      <Field label="Confirmar senha" error={errors.confirmPassword?.message}>
        <input
          type="password"
          autoComplete="new-password"
          placeholder="Repita a senha"
          className={authInputCls}
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register("confirmPassword")}
        />
      </Field>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Criando conta…" : "Criar conta"}
      </Button>

      <p className="text-xs text-gray-500">
        Ao criar a conta você concorda com nossa política de privacidade (LGPD).
      </p>
    </form>
  );
}

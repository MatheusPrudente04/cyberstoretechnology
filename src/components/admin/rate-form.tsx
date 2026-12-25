"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, authInputCls } from "@/components/auth/form-ui";
import { rateFormSchema, type RateFormValues } from "@/lib/validations/sales";
import { cn } from "@/lib/utils";

const inputCls = cn(authInputCls, "h-10");

/**
 * Formulário de tarifa de frete por faixa de CEP (Fase 5).
 * Fórmula (banco): frete = base + ceil(kg) × valor_por_kg (mínimo 1 kg).
 */
export function RateForm() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RateFormValues>({
    resolver: zodResolver(rateFormSchema),
    defaultValues: {
      cep_start: "",
      cep_end: "",
      base: "",
      per_kg: "",
      estimated_days: "",
      active: true,
    },
  });

  async function onSubmit(values: RateFormValues) {
    setApiError(null);
    try {
      const res = await fetch("/api/admin/shipping-rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setApiError(data.error ?? "Não foi possível salvar a tarifa.");
        return;
      }
      router.push("/admin/fretes");
      router.refresh();
    } catch {
      setApiError("Falha de conexão. Tente novamente.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {apiError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {apiError}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-grafite">Faixa de CEP</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="CEP inicial (8 dígitos)" error={errors.cep_start?.message}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={8}
              placeholder="01000000"
              className={inputCls}
              {...register("cep_start")}
            />
          </Field>
          <Field label="CEP final (8 dígitos)" error={errors.cep_end?.message}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={8}
              placeholder="19999999"
              className={inputCls}
              {...register("cep_end")}
            />
          </Field>
          <Field label="Tarifa base (R$)" error={errors.base?.message}>
            <input
              type="text"
              inputMode="decimal"
              placeholder="19,90"
              className={inputCls}
              {...register("base")}
            />
          </Field>
          <Field label="Valor por kg (R$)" error={errors.per_kg?.message}>
            <input
              type="text"
              inputMode="decimal"
              placeholder="3,90"
              className={inputCls}
              {...register("per_kg")}
            />
          </Field>
          <Field label="Prazo em dias (opcional)" error={errors.estimated_days?.message}>
            <input
              type="text"
              inputMode="numeric"
              placeholder="3"
              className={inputCls}
              {...register("estimated_days")}
            />
          </Field>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-grafite">
            <input type="checkbox" className="h-4 w-4 rounded border-gray-300 accent-brand" {...register("active")} />
            Tarifa ativa
          </label>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          Frete = tarifa base + ceil(peso_kg) × valor por kg (mínimo 1 kg), calculado no servidor.
          Faixas não podem se sobrepor. Ajuste os valores a qualquer momento — a cotação sempre
          lê a tarifa vigente.
        </p>
      </section>

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando…" : "Criar tarifa"}
        </Button>
      </div>
    </form>
  );
}

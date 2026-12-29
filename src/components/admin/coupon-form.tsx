"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, authInputCls } from "@/components/auth/form-ui";
import { couponFormSchema, type CouponFormValues } from "@/lib/validations/sales";
import { cn } from "@/lib/utils";

const inputCls = cn(authInputCls, "h-10");

/**
 * Formulário de cupom (Fase 5). O parsing R$→centavos e as regras de
 * percentual acontecem no servidor (parseCouponForm) — aqui só a forma.
 */
export function CouponForm() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: {
      code: "",
      type: "percent",
      value: "",
      min_order: "",
      max_redemptions: "",
      expires_at: "",
    },
  });

  const type = watch("type");

  async function onSubmit(values: CouponFormValues) {
    setApiError(null);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setApiError(data.error ?? "Não foi possível salvar o cupom.");
        return;
      }
      router.push("/admin/cupons");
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
        <h2 className="font-semibold text-grafite">Cupom</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Código" error={errors.code?.message}>
            <input
              type="text"
              placeholder="BEMVINDO10"
              className={inputCls}
              {...register("code")}
            />
          </Field>
          <Field label="Tipo" error={errors.type?.message}>
            <select className={inputCls} {...register("type")}>
              <option value="percent">Percentual (%)</option>
              <option value="fixed">Valor fixo (R$)</option>
            </select>
          </Field>
          <Field
            label={type === "percent" ? "Percentual (1–100)" : "Valor (R$)"}
            error={errors.value?.message}
          >
            <input
              type="text"
              inputMode="decimal"
              placeholder={type === "percent" ? "10" : "50,00"}
              className={inputCls}
              {...register("value")}
            />
          </Field>
          <Field label="Pedido mínimo (R$, opcional)" error={errors.min_order?.message}>
            <input
              type="text"
              inputMode="decimal"
              placeholder="200,00"
              className={inputCls}
              {...register("min_order")}
            />
          </Field>
          <Field label="Limite de usos (opcional)" error={errors.max_redemptions?.message}>
            <input
              type="text"
              inputMode="numeric"
              placeholder="100"
              className={inputCls}
              {...register("max_redemptions")}
            />
          </Field>
          <Field label="Validade (opcional)" error={errors.expires_at?.message}>
            <input type="datetime-local" className={inputCls} {...register("expires_at")} />
          </Field>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          O desconto é aplicado apenas na cotação e na criação do pedido, validado no banco. O
          cupom só é considerado &quot;usado&quot; quando o pagamento for confirmado (Fase 6).
        </p>
      </section>

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando…" : "Criar cupom"}
        </Button>
      </div>
    </form>
  );
}

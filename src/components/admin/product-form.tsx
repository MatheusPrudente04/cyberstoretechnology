"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, authInputCls } from "@/components/auth/form-ui";
import {
  adminProductFormSchema,
  type AdminProductForm,
} from "@/lib/validations/product";
import { parseBRLToCents, fromCents, slugify, cn } from "@/lib/utils";

type CategoryOption = { id: string; name: string };

export type ProductInitial = {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  sku: string;
  categoryId: string;
  priceCents: number;
  compareAtCents: number | null;
  costCents: number | null;
  stock: number;
  weightG: number;
  warrantyMonths: number;
  specs: Record<string, string>;
  active: boolean;
  featured: boolean;
  bestSeller: boolean;
};

const money = (cents: number | null) =>
  cents == null ? "" : fromCents(cents).toFixed(2).replace(".", ",");

const inputCls = cn(authInputCls, "h-10");
const textareaCls =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-grafite outline-none transition-colors placeholder:text-gray-400 focus:border-brand";
const checkCls = "h-4 w-4 rounded border-gray-300 accent-brand";

export function ProductForm({
  categories,
  product,
}: {
  categories: CategoryOption[];
  product?: ProductInitial;
}) {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const isEdit = Boolean(product);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AdminProductForm>({
    resolver: zodResolver(adminProductFormSchema),
    defaultValues: product
      ? {
          name: product.name,
          slug: product.slug,
          description: product.description,
          brand: product.brand,
          sku: product.sku,
          categoryId: product.categoryId,
          priceBRL: money(product.priceCents),
          compareAtBRL: money(product.compareAtCents),
          costBRL: money(product.costCents),
          stock: String(product.stock),
          weightG: String(product.weightG),
          warrantyMonths: String(product.warrantyMonths),
          specsJson:
            Object.keys(product.specs).length > 0
              ? JSON.stringify(product.specs, null, 2)
              : "",
          active: product.active,
          featured: product.featured,
          bestSeller: product.bestSeller,
        }
      : {
          name: "",
          slug: "",
          description: "",
          brand: "",
          sku: "",
          categoryId: categories[0]?.id ?? "",
          priceBRL: "",
          compareAtBRL: "",
          costBRL: "",
          stock: "0",
          weightG: "0",
          warrantyMonths: "12",
          specsJson: "",
          active: true,
          featured: false,
          bestSeller: false,
        },
  });

  async function onSubmit(v: AdminProductForm) {
    setApiError(null);
    const payload = {
      name: v.name,
      slug: v.slug,
      description: v.description ?? "",
      brand: v.brand,
      sku: v.sku,
      categoryId: v.categoryId,
      priceCents: parseBRLToCents(v.priceBRL),
      compareAtCents: v.compareAtBRL ? parseBRLToCents(v.compareAtBRL) : null,
      costCents: v.costBRL ? parseBRLToCents(v.costBRL) : null,
      stock: Number(v.stock),
      weightG: Number(v.weightG),
      warrantyMonths: Number(v.warrantyMonths),
      specs: (v.specsJson?.trim() ? JSON.parse(v.specsJson) : {}) as Record<string, string>,
      active: v.active,
      featured: v.featured,
      bestSeller: v.bestSeller,
    };

    try {
      const res = await fetch(isEdit ? `/api/admin/products/${product!.id}` : "/api/admin/products", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setApiError(data.error ?? "Não foi possível salvar.");
        return;
      }
      router.push("/admin/produtos");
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
        <h2 className="font-semibold text-grafite">Informações</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Nome" error={errors.name?.message}>
            <input
              type="text"
              className={inputCls}
              {...register("name", {
                onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                  if (!isEdit && !slugTouched && e.target.value) {
                    setValue("slug", slugify(e.target.value), { shouldValidate: true });
                  }
                },
              })}
            />
          </Field>
          <Field label="Slug (URL)" error={errors.slug?.message}>
            <input
              type="text"
              placeholder="fone-bluetooth-pro"
              className={inputCls}
              {...register("slug", {
                onChange: () => {
                  setSlugTouched(true);
                },
              })}
            />
          </Field>
          <Field label="Marca" error={errors.brand?.message}>
            <input type="text" className={inputCls} {...register("brand")} />
          </Field>
          <Field label="SKU" error={errors.sku?.message}>
            <input type="text" className={inputCls} {...register("sku")} />
          </Field>
          <Field label="Categoria" error={errors.categoryId?.message}>
            <select className={inputCls} {...register("categoryId")}>
              {categories.length === 0 && <option value="">Crie uma categoria antes</option>}
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Descrição" error={errors.description?.message}>
              <textarea rows={4} className={textareaCls} {...register("description")} />
            </Field>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-grafite">Preço</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="Preço de venda (R$)" error={errors.priceBRL?.message}>
            <input
              type="text"
              inputMode="decimal"
              placeholder="129,90"
              className={inputCls}
              {...register("priceBRL")}
            />
          </Field>
          <Field label="Preço antes (R$)" error={errors.compareAtBRL?.message}>
            <input
              type="text"
              inputMode="decimal"
              placeholder="159,90"
              className={inputCls}
              {...register("compareAtBRL")}
            />
          </Field>
          <Field label="Custo interno (R$)" error={errors.costBRL?.message}>
            <input
              type="text"
              inputMode="decimal"
              placeholder="79,90"
              className={inputCls}
              {...register("costBRL")}
            />
          </Field>
        </div>
        <p className="mt-2 text-xs text-gray-400">
          Custo interno nunca aparece para o cliente — usado apenas em relatórios (Fase 4+).
        </p>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-grafite">Estoque e envio</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="Estoque" error={errors.stock?.message}>
            <input type="text" inputMode="numeric" className={inputCls} {...register("stock")} />
          </Field>
          <Field label="Peso (g)" error={errors.weightG?.message}>
            <input type="text" inputMode="numeric" className={inputCls} {...register("weightG")} />
          </Field>
          <Field label="Garantia (meses)" error={errors.warrantyMonths?.message}>
            <input
              type="text"
              inputMode="numeric"
              className={inputCls}
              {...register("warrantyMonths")}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-grafite">Especificações técnicas</h2>
        <div className="mt-4">
          <Field label='JSON no formato {"Chave": "Valor"}' error={errors.specsJson?.message}>
            <textarea
              rows={4}
              placeholder={'{\n  "Conexão": "Bluetooth 5.3",\n  "Autonomia": "30h"\n}'}
              className={cn(textareaCls, "font-mono")}
              {...register("specsJson")}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-grafite">Exibição</h2>
        <div className="mt-4 flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm text-grafite">
            <input type="checkbox" className={checkCls} {...register("active")} />
            Ativo na loja
          </label>
          <label className="flex items-center gap-2 text-sm text-grafite">
            <input type="checkbox" className={checkCls} {...register("featured")} />
            Destaque (home)
          </label>
          <label className="flex items-center gap-2 text-sm text-grafite">
            <input type="checkbox" className={checkCls} {...register("bestSeller")} />
            Mais vendido
          </label>
        </div>
      </section>

      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Salvando…" : isEdit ? "Salvar alterações" : "Criar produto"}
        </Button>
        <Link
          href="/admin/produtos"
          className="text-sm text-gray-500 hover:text-grafite hover:underline"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, authInputCls } from "@/components/auth/form-ui";
import { adminCategoryFormSchema, type AdminCategoryForm } from "@/lib/validations/product";
import { slugify, cn } from "@/lib/utils";

export type CategoryInitial = {
  id: string;
  name: string;
  slug: string;
  description: string;
  position: number;
  active: boolean;
};

const inputCls = cn(authInputCls, "h-10");
const checkCls = "h-4 w-4 rounded border-gray-300 accent-brand";

export function CategoryForm({ category }: { category?: CategoryInitial }) {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const isEdit = Boolean(category);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AdminCategoryForm>({
    resolver: zodResolver(adminCategoryFormSchema),
    defaultValues: category
      ? {
          name: category.name,
          slug: category.slug,
          description: category.description,
          position: String(category.position),
          active: category.active,
        }
      : { name: "", slug: "", description: "", position: "0", active: true },
  });

  async function onSubmit(v: AdminCategoryForm) {
    setApiError(null);
    const payload = {
      name: v.name,
      slug: v.slug,
      description: v.description ?? "",
      position: Number(v.position),
      active: v.active,
    };
    try {
      const res = await fetch(
        isEdit ? `/api/admin/categories/${category!.id}` : "/api/admin/categories",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setApiError(data.error ?? "Não foi possível salvar.");
        return;
      }
      router.push("/admin/categorias");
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
        <div className="grid gap-4 sm:grid-cols-2">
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
              placeholder="fones-de-ouvido"
              className={inputCls}
              {...register("slug", {
                onChange: () => {
                  setSlugTouched(true);
                },
              })}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Descrição" error={errors.description?.message}>
              <input type="text" className={inputCls} {...register("description")} />
            </Field>
          </div>
          <Field label="Posição na navegação" error={errors.position?.message}>
            <input type="text" inputMode="numeric" className={inputCls} {...register("position")} />
          </Field>
          <label className="mt-6 flex items-center gap-2 text-sm text-grafite">
            <input type="checkbox" className={checkCls} {...register("active")} />
            Categoria ativa
          </label>
        </div>
      </section>

      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Salvando…" : isEdit ? "Salvar alterações" : "Criar categoria"}
        </Button>
        <Link
          href="/admin/categorias"
          className="text-sm text-gray-500 hover:text-grafite hover:underline"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}

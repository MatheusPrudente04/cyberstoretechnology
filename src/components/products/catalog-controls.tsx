"use client";

import { useRouter } from "next/navigation";
import type { CatalogFilters } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

export function CatalogControls({
  q,
  categoria,
  marca,
  ordem,
  brands,
}: {
  q?: string;
  categoria?: string;
  marca?: string;
  ordem: NonNullable<CatalogFilters["ordem"]>;
  brands: string[];
}) {
  const router = useRouter();

  function navigate(updates: Record<string, string | undefined>) {
    const current: Record<string, string | undefined> = {
      q,
      categoria,
      marca,
      ordem: ordem === "relevancia" ? undefined : ordem,
    };
    const merged = { ...current, ...updates };
    const params = new URLSearchParams();
    if (merged.q) params.set("q", merged.q);
    if (merged.categoria) params.set("categoria", merged.categoria);
    if (merged.marca) params.set("marca", merged.marca);
    if (merged.ordem) params.set("ordem", merged.ordem);
    const qs = params.toString();
    router.push(qs ? `/produtos?${qs}` : "/produtos");
  }

  const selectCls =
    "h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-grafite outline-none transition-colors focus:border-brand";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-sm text-gray-600">
        Ordenar:
        <select
          value={ordem}
          onChange={(e) => navigate({ ordem: e.target.value || undefined })}
          className={cn(selectCls, "ml-2")}
          aria-label="Ordenar por"
        >
          <option value="relevancia">Relevância</option>
          <option value="menor-preco">Menor preço</option>
          <option value="maior-preco">Maior preço</option>
          <option value="novidades">Novidades</option>
          <option value="nome">Nome</option>
        </select>
      </label>

      <label className="text-sm text-gray-600">
        Marca:
        <select
          value={marca ?? ""}
          onChange={(e) => navigate({ marca: e.target.value || undefined })}
          className={cn(selectCls, "ml-2")}
          aria-label="Filtrar por marca"
        >
          <option value="">Todas</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

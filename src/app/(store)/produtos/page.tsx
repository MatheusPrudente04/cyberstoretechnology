import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ProductCard } from "@/components/products/product-card";
import { CatalogControls } from "@/components/products/catalog-controls";
import {
  searchAndFilter,
  getCategoryBySlug,
  getBrands,
  type CatalogFilters,
} from "@/lib/data/catalog";

export const metadata = { title: "Catálogo" };

type SP = Record<string, string | string[] | undefined>;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const categoria = typeof sp.categoria === "string" ? sp.categoria : undefined;
  const marca = typeof sp.marca === "string" ? sp.marca : undefined;
  const ordem = (
    typeof sp.ordem === "string" ? sp.ordem : "relevancia"
  ) as NonNullable<CatalogFilters["ordem"]>;
  const ofertas = sp.ofertas === "1";
  const page = typeof sp.page === "string" ? Number(sp.page) : 1;

  const { items, total, totalPages, page: currentPage } = await searchAndFilter({
    q,
    categoria,
    marca,
    ordem,
    ofertas,
    page,
  });

  const [category, brands] = await Promise.all([
    categoria ? getCategoryBySlug(categoria) : undefined,
    getBrands(),
  ]);
  const hasFilters = Boolean(q || categoria || marca || ofertas || ordem !== "relevancia");

  const base = new URLSearchParams();
  if (q) base.set("q", q);
  if (categoria) base.set("categoria", categoria);
  if (marca) base.set("marca", marca);
  if (ofertas) base.set("ofertas", "1");
  if (ordem !== "relevancia") base.set("ordem", ordem);
  const baseStr = base.toString();

  return (
    <Container className="py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-grafite">
          {category ? category.name : "Catálogo"}
        </h1>
        <p className="text-sm text-gray-500">
          {total} {total === 1 ? "produto" : "produtos"}
          {q && <> para “{q}”</>}
          {ofertas && <> em oferta</>}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <CatalogControls q={q} categoria={categoria} marca={marca} ordem={ordem} brands={brands} />
        {hasFilters && (
          <Link href="/produtos" className="text-sm text-brand hover:underline">
            Limpar filtros
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-16 text-center text-gray-500">
          Nenhum produto encontrado com esses filtros.
          <div className="mt-4">
            <Link href="/produtos" className="text-brand hover:underline">
              Ver todos os produtos
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const params = new URLSearchParams(baseStr);
            params.set("page", String(p));
            return (
              <Link
                key={p}
                href={`/produtos?${params.toString()}`}
                className={`h-9 w-9 rounded-lg border text-sm ${
                  p === currentPage
                    ? "border-brand bg-brand text-white"
                    : "border-gray-300 text-grafite hover:border-brand"
                }`}
                aria-label={`Página ${p}`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </Container>
  );
}

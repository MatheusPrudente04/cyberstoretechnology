import { Container } from "@/components/ui/container";

/**
 * Fallback do segmento /produtos. O shell (header/nav/footer do layout)
 * é instantâneo; este skeleton cobre o conteúdo que depende de
 * searchParams/params (runtime data) até o HTML dinâmico chegar.
 */
export default function CatalogLoading() {
  return (
    <Container className="py-10" role="status" aria-label="Carregando">
      <span className="sr-only">Carregando conteúdo do catálogo…</span>
      <div className="h-9 w-56 animate-pulse rounded-lg bg-gray-200" />
      <div className="mt-3 h-4 w-44 animate-pulse rounded bg-gray-200" />
      <div className="mt-6 flex gap-3">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-gray-200" />
        <div className="h-10 w-44 animate-pulse rounded-lg bg-gray-200" />
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-xl bg-gray-200"
            aria-hidden="true"
          />
        ))}
      </div>
    </Container>
  );
}

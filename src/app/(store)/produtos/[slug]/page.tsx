import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/products/price";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductPurchasePanel } from "@/components/products/product-purchase-panel";
import { ProductCard } from "@/components/products/product-card";
import { getProductBySlug, getRelated } from "@/lib/data/catalog";

// Sem generateStaticParams: os produtos são renderizados sob demanda.
// Pré-gerar rotas exige ao menos um produto no banco (Cache Components),
// e o catálogo pode estar vazio no início.

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado" };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelated(slug, 4);
  const hasDiscount =
    typeof product.compareAtCents === "number" && product.compareAtCents > product.priceCents;
  const inStock = product.stock > 0;

  return (
    <Container className="py-10">
      <nav className="mb-6 text-sm text-gray-500">
        <Link href="/produtos" className="hover:text-brand">
          Catálogo
        </Link>
        <span className="px-2">/</span>
        <span className="text-grafite">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery name={product.name} brand={product.brand} />

        <div>
          <p className="text-sm uppercase tracking-wide text-gray-400">{product.brand}</p>
          <h1 className="mt-1 text-3xl font-bold text-grafite">{product.name}</h1>
          {hasDiscount && (
            <Badge className="mt-3 bg-red-600 text-white">Oferta</Badge>
          )}
          <div className="mt-4">
            <Price priceCents={product.priceCents} compareAtCents={product.compareAtCents} />
          </div>
          <p className={`mt-3 text-sm ${inStock ? "text-green-600" : "text-red-600"}`}>
            {inStock ? `Em estoque (${product.stock} un.)` : "Esgotado"}
          </p>
          <p className="mt-4 text-gray-600">{product.description}</p>

          <div className="mt-6">
            <ProductPurchasePanel product={product} />
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-gray-200 pt-6 text-sm">
            <div>
              <dt className="text-gray-500">SKU</dt>
              <dd className="text-grafite">{product.sku}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Garantia</dt>
              <dd className="text-grafite">{product.warrantyMonths} meses</dd>
            </div>
            <div>
              <dt className="text-gray-500">Peso</dt>
              <dd className="text-grafite">{(product.weightG / 1000).toFixed(2)} kg</dd>
            </div>
            <div>
              <dt className="text-gray-500">Marca</dt>
              <dd className="text-grafite">{product.brand}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-grafite">Especificações técnicas</h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
          {Object.entries(product.specs).map(([k, v], i) => (
            <div
              key={k}
              className={`flex justify-between px-4 py-3 text-sm ${
                i % 2 ? "bg-gray-light" : "bg-white"
              }`}
            >
              <span className="text-gray-500">{k}</span>
              <span className="text-grafite">{v}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Avaliações: NENHUMA fictícia (Cap. 5.4). */}
      <section className="mt-12 rounded-xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
        <p>
          Avaliações de clientes estarão disponíveis apenas após compras reais (Fase 3+). Não
          publicamos avaliações fictícias.
        </p>
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-grafite">Você também pode gostar</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}

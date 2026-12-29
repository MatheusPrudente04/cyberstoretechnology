import Link from "next/link";
import { ProductImage } from "./product-image";
import { Price } from "./price";
import { AddToCartButton } from "./add-to-cart-button";
import { Badge } from "@/components/ui/badge";
import type { DemoProduct } from "@/data/catalog";

export function ProductCard({ product }: { product: DemoProduct }) {
  const hasDiscount =
    typeof product.compareAtCents === "number" && product.compareAtCents > product.priceCents;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/produtos/${product.slug}`} className="relative block p-4">
        {hasDiscount && (
          <Badge className="absolute left-3 top-3 bg-red-600 text-white">Oferta</Badge>
        )}
        <ProductImage name={product.name} brand={product.brand} className="aspect-square w-full" />
      </Link>
      <div className="flex flex-1 flex-col p-4 pt-0">
        <p className="text-xs uppercase tracking-wide text-gray-400">{product.brand}</p>
        <Link
          href={`/produtos/${product.slug}`}
          className="mt-1 line-clamp-2 font-medium text-grafite hover:text-brand"
        >
          {product.name}
        </Link>
        <div className="mt-3">
          <Price priceCents={product.priceCents} compareAtCents={product.compareAtCents} />
        </div>
        <div className="mt-4">
          <AddToCartButton product={product} full />
        </div>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { buttonVariants } from "@/components/ui/button";
import { VariantSelector } from "./variant-selector";
import { cn } from "@/lib/utils";
import type { DemoProduct } from "@/data/catalog";

export function ProductPurchasePanel({ product }: { product: DemoProduct }) {
  const { addItem } = useCart();
  const [variant, setVariant] = React.useState(product.variants?.[0]?.values[0]);
  const [qty, setQty] = React.useState(1);
  const inStock = product.stock > 0;

  return (
    <div className="space-y-4">
      {product.variants?.[0] && (
        <VariantSelector
          options={product.variants[0]}
          value={variant ?? ""}
          onChange={setVariant}
        />
      )}

      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-600">Quantidade</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQty(Math.max(1, qty - 1))}
            className="h-9 w-9 rounded border border-gray-300 text-grafite"
            aria-label="Diminuir quantidade"
          >
            −
          </button>
          <span className="w-8 text-center">{qty}</span>
          <button
            type="button"
            onClick={() => setQty(qty + 1)}
            className="h-9 w-9 rounded border border-gray-300 text-grafite"
            aria-label="Aumentar quantidade"
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        disabled={!inStock}
        onClick={() =>
          addItem(
            {
              productId: product.id,
              slug: product.slug,
              name: product.name,
              brand: product.brand,
              priceCents: product.priceCents,
              variant,
            },
            qty,
          )
        }
        className={cn(buttonVariants({ size: "lg" }), "w-full")}
      >
        <ShoppingCart className="h-4 w-4" />
        {inStock ? "Adicionar ao carrinho" : "Esgotado"}
      </button>

      {!inStock && (
        <p className="text-sm text-red-600">Produto temporariamente indisponível.</p>
      )}
    </div>
  );
}

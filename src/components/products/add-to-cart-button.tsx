"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DemoProduct } from "@/data/catalog";

export function AddToCartButton({
  product,
  full,
  variantLabel,
}: {
  product: DemoProduct;
  full?: boolean;
  variantLabel?: string;
}) {
  const { addItem } = useCart();
  return (
    <button
      type="button"
      onClick={() =>
        addItem(
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            priceCents: product.priceCents,
            variant: variantLabel,
          },
          1,
        )
      }
      className={cn(buttonVariants({ variant: "primary", size: "sm" }), full && "w-full")}
      aria-label={`Adicionar ${product.name} ao carrinho`}
    >
      <ShoppingCart className="h-4 w-4" />
      Adicionar
    </button>
  );
}

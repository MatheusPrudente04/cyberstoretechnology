"use client";

import Link from "next/link";
import { ProductImage } from "./product-image";
import { useCart, type CartItem } from "@/components/cart/cart-provider";
import { formatBRL } from "@/lib/utils";

export function CartItemRow({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem } = useCart();
  return (
    <div className="flex gap-4 border-b border-gray-200 py-4">
      <Link href={`/produtos/${item.slug}`} className="shrink-0">
        <ProductImage name={item.name} brand={item.brand} className="h-20 w-20" />
      </Link>
      <div className="flex flex-1 flex-col">
        <Link href={`/produtos/${item.slug}`} className="font-medium text-grafite hover:text-brand">
          {item.name}
        </Link>
        {item.variant && <span className="text-xs text-gray-500">Variante: {item.variant}</span>}
        <span className="text-sm text-gray-500">{formatBRL(item.priceCents)}</span>
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variant)}
            className="h-8 w-8 rounded border border-gray-300 text-grafite"
            aria-label="Diminuir quantidade"
          >
            −
          </button>
          <span className="w-8 text-center">{item.quantity}</span>
          <button
            type="button"
            onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variant)}
            className="h-8 w-8 rounded border border-gray-300 text-grafite"
            aria-label="Aumentar quantidade"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => removeItem(item.productId, item.variant)}
            className="ml-2 text-sm text-red-600 hover:underline"
          >
            Remover
          </button>
        </div>
      </div>
      <div className="font-semibold text-grafite">
        {formatBRL(item.priceCents * item.quantity)}
      </div>
    </div>
  );
}

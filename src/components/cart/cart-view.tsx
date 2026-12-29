"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { CartItemRow } from "@/components/products/cart-item";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { formatBRL } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function CartView() {
  const { items, subtotalCents, clear } = useCart();
  const count = items.reduce((s, i) => s + i.quantity, 0);

  if (items.length === 0) {
    return (
      <Container className="py-20 text-center">
        <h1 className="text-3xl font-bold text-grafite">Seu carrinho está vazio</h1>
        <p className="mx-auto mt-3 max-w-md text-gray-500">
          Adicione produtos do nosso catálogo para começar sua compra.
        </p>
        <Link
          href="/produtos"
          className={cn(buttonVariants({ size: "lg" }), "mt-8 inline-flex")}
        >
          Ver catálogo
        </Link>
      </Container>
    );
  }

  return (
    <Container className="py-10">
      <h1 className="text-2xl font-bold text-grafite">Carrinho</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {items.map((item) => (
            <CartItemRow
              key={`${item.productId}-${item.variant ?? ""}`}
              item={item}
            />
          ))}
        </div>

        <aside className="h-fit rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Subtotal ({count} itens)</p>
          <p className="mt-1 text-2xl font-bold text-grafite">{formatBRL(subtotalCents)}</p>
          <p className="mt-1 text-xs text-gray-400">
            Frete e cupons serão aplicados no checkout (Fase 5). O servidor recalculará todos os
            valores.
          </p>
          <Link href="/checkout" className={cn(buttonVariants({ size: "lg" }), "mt-4 w-full")}>
            Finalizar compra
          </Link>
          <button
            type="button"
            onClick={clear}
            className="mt-3 w-full text-sm text-gray-500 hover:text-red-600"
          >
            Esvaziar carrinho
          </button>
        </aside>
      </div>
    </Container>
  );
}

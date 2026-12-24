"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

export function CartBadge({ className }: { className?: string }) {
  const { count } = useCart();
  return (
    <Link
      href="/carrinho"
      aria-label={`Carrinho (${count} ${count === 1 ? "item" : "itens"})`}
      className={cn(
        "relative inline-flex items-center text-grafite transition-colors hover:text-brand",
        className,
      )}
    >
      <ShoppingCart className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

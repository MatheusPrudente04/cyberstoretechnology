import { Suspense } from "react";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/cart-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CategoryNav } from "@/components/layout/category-nav";
import { PageBackBar } from "@/components/layout/page-back-bar";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <CategoryNav />
        <Suspense fallback={null}><PageBackBar /></Suspense>
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </CartProvider>
  );
}

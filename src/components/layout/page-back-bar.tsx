"use client";

import { usePathname } from "next/navigation";
import { BackButton } from "@/components/layout/back-button";

/**
 * Barra com o botão "Voltar" em todas as telas internas.
 * Não aparece na home ("/"), que é a raiz do site.
 * `fallbackHref` padrão: "/" (ou o pai do caminho, quando for admin/conta).
 */
export function PageBackBar() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  const segments = pathname.split("/").filter(Boolean);
  const parent = segments.length > 1 ? "/" + segments.slice(0, -1).join("/") : "/";

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <BackButton fallbackHref={parent} />
    </div>
  );
}

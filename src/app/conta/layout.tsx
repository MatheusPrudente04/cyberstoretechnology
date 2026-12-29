import { Suspense, type ReactNode } from "react";
import { PageBackBar } from "@/components/layout/page-back-bar";

/**
 * Área do cliente: botão "Voltar" em todas as telas de conta/pedidos.
 * A barra usa usePathname (client), então fica em <Suspense> para não
 * quebrar a pré-renderização de rotas dinâmicas (/conta/pedidos/[id]).
 */
export default function ContaLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <PageBackBar />
      </Suspense>
      {children}
    </>
  );
}

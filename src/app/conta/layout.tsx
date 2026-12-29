import { Suspense, type ReactNode } from "react";
import { PageBackBar } from "@/components/layout/page-back-bar";
import { CyberBackdrop } from "@/components/layout/cyber-backdrop";

/**
 * Área do cliente: botão "Voltar" em todas as telas de conta/pedidos.
 * A barra usa usePathname (client), então fica em <Suspense> para não
 * quebrar a pré-renderização de rotas dinâmicas (/conta/pedidos/[id]).
 */
export default function ContaLayout({ children }: { children: ReactNode }) {
  return (
    <div className="theme-dark relative min-h-screen">
      <CyberBackdrop fixed />
      <div className="relative z-10">
        <Suspense fallback={null}>
          <PageBackBar />
        </Suspense>
        {children}
      </div>
    </div>
  );
}

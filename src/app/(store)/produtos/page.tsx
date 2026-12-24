import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Catálogo" };

/**
 * Página stub do catálogo (Fase 1).
 * O catálogo completo (busca, filtros, variações) será implementado na Fase 2.
 * Evita link quebrado vindo da home e deixa clara a fase pendente.
 */
export default function ProdutosPage() {
  return (
    <Container className="py-20 text-center">
      <h1 className="text-3xl font-bold text-grafite">Catálogo de produtos</h1>
      <p className="mx-auto mt-3 max-w-xl text-gray-500">
        O catálogo completo, com busca, filtros e variações, será implementado na
        Fase 2 — Frontend da loja.
      </p>
      <Link
        href="/"
        className={cn(buttonVariants({ variant: "outline" }), "mt-8 inline-flex")}
      >
        Voltar ao início
      </Link>
    </Container>
  );
}

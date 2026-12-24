import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="mt-2 text-3xl font-bold text-grafite">Página não encontrada</h1>
      <p className="mx-auto mt-3 max-w-md text-gray-500">
        O link pode estar quebrado ou a página foi movida.
      </p>
      <Link
        href="/"
        className={cn(buttonVariants({ variant: "outline" }), "mt-6 inline-flex")}
      >
        Voltar ao início
      </Link>
    </Container>
  );
}

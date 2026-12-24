import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Minha conta" };

export default function ContaStub() {
  return (
    <Container className="py-20 text-center">
      <h1 className="text-3xl font-bold text-grafite">Minha conta</h1>
      <p className="mx-auto mt-3 max-w-xl text-gray-500">
        Cadastro, login, endereços, pedidos e segurança serão implementados na Fase 3 (Banco e
        Autenticação) com Supabase Auth, respeitando LGPD e RLS.
      </p>
      <Link
        href="/produtos"
        className={cn(buttonVariants({ variant: "outline" }), "mt-8 inline-flex")}
      >
        Continuar comprando
      </Link>
    </Container>
  );
}

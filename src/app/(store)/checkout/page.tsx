import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Checkout" };

export default function CheckoutStub() {
  return (
    <Container className="py-20 text-center">
      <h1 className="text-3xl font-bold text-grafite">Checkout</h1>
      <p className="mx-auto mt-3 max-w-xl text-gray-500">
        O checkout completo (endereço, frete, cupons e pagamento via Mercado Pago) será
        implementado na Fase 5 (Checkout) e Fase 6 (Pagamentos).
      </p>
      <p className="mx-auto mt-2 max-w-xl text-gray-500">
        Por ora, o carrinho já persiste localmente e o servidor recalculará todos os valores na
        Fase 5 — o frontend nunca define preços.
      </p>
      <Link
        href="/carrinho"
        className={cn(buttonVariants({ variant: "outline" }), "mt-8 inline-flex")}
      >
        Voltar ao carrinho
      </Link>
    </Container>
  );
}

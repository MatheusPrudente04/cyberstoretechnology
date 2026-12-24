import Link from "next/link";
import {
  ShieldCheck,
  Truck,
  Headphones,
  Zap,
  CreditCard,
  RotateCcw,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

const benefits = [
  { icon: Truck, title: "Frete por CEP", text: "Prazo e valor estimados na hora da compra." },
  { icon: CreditCard, title: "Pagamento seguro", text: "Pix, cartão e boleto via gateway oficial." },
  { icon: ShieldCheck, title: "Compra protegida", text: "Dados criptografados e LGPD compatível." },
  { icon: Headphones, title: "Suporte humano", text: "Atendimento para trocas e dúvidas." },
  { icon: RotateCcw, title: "Trocas e devoluções", text: "Processo claro e acompanhável." },
  { icon: Zap, title: "Tecnologia de ponta", text: "Fones, áudio, gaming e smart home." },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-gradient-to-b from-grafite to-[#0b1220] text-white">
        <Container className="py-20 text-center md:py-28">
          <Badge className="bg-brand-light/20 text-brand-light">
            Eletrônicos & Dropshipping
          </Badge>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight md:text-6xl">
            {siteConfig.slogan}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-300">
            A {siteConfig.name} conecta você aos melhores eletrônicos: fones, áudio,
            acessórios, informática, periféricos gamer e casa inteligente.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/produtos"
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-brand-light text-grafite hover:bg-white",
              )}
            >
              Ver catálogo
            </Link>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <h2 className="text-2xl font-bold text-grafite">Por que comprar na Cyber Store</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map(({ icon: Icon, title, text }) => (
              <Card key={title}>
                <CardContent className="flex gap-4 p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-grafite">{title}</p>
                    <p className="mt-1 text-sm text-gray-500">{text}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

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
import { ProductCard } from "@/components/products/product-card";
import { Newsletter } from "@/components/marketing/newsletter";
import { CyberBackdrop } from "@/components/layout/cyber-backdrop";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { DemoProduct } from "@/data/catalog";
import {
  getCategories,
  getFeatured,
  getBestSellers,
  getNewArrivals,
} from "@/lib/data/catalog";

const benefits = [
  { icon: Truck, title: "Frete por CEP", text: "Prazo e valor estimados na hora da compra." },
  { icon: CreditCard, title: "Pagamento seguro", text: "Pix, cartão e boleto via gateway oficial." },
  { icon: ShieldCheck, title: "Compra protegida", text: "Dados criptografados e LGPD compatível." },
  { icon: Headphones, title: "Suporte humano", text: "Atendimento para trocas e dúvidas." },
  { icon: RotateCcw, title: "Trocas e devoluções", text: "Processo claro e acompanhável." },
  { icon: Zap, title: "Tecnologia de ponta", text: "Fones, áudio, gaming e smart home." },
];

function ProductRow({
  title,
  href,
  products,
}: {
  title: string;
  href: string;
  products: DemoProduct[];
}) {
  return (
    <section className="py-12">
      <Container>
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold text-grafite">{title}</h2>
          <Link href={href} className="text-sm font-medium text-brand hover:underline">
            Ver tudo
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export default async function HomePage() {
  const [categories, featured, bestSellers, news] = await Promise.all([
    getCategories(),
    getFeatured(4),
    getBestSellers(4),
    getNewArrivals(4),
  ]);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-grafite to-[#0b1220] text-white">
        <CyberBackdrop />
        <Container className="relative py-20 text-center md:py-28">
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

      <section className="py-14">
        <Container>
          <h2 className="text-2xl font-bold text-grafite">Compre por categoria</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/produtos?categoria=${c.slug}`}
                className="group rounded-xl border border-gray-200 bg-white p-5 text-center transition hover:border-brand hover:shadow-md"
              >
                <p className="font-medium text-grafite group-hover:text-brand">{c.name}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <ProductRow title="Produtos em destaque" href="/produtos" products={featured} />
      <ProductRow title="Mais vendidos" href="/produtos?ordem=maior-preco" products={bestSellers} />
      <ProductRow title="Lançamentos" href="/produtos?ordem=novidades" products={news} />

      <section className="bg-gray-light py-14">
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

      <Newsletter />
    </>
  );
}

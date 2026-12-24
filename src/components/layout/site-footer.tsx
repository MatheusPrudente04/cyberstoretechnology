import Link from "next/link";
import { Container } from "@/components/ui/container";
import { getCategories } from "@/lib/data/catalog";
import { siteConfig } from "@/config/site";

// Avaliado no build para não quebrar a pré-renderização estática.
const currentYear = new Date().getFullYear();

export async function SiteFooter() {
  const categories = await getCategories();
  return (
    <footer className="border-t border-gray-200 bg-gray-light">
      <Container className="grid gap-10 py-12 md:grid-cols-4">
        <div>
          <p className="text-lg font-bold text-grafite">{siteConfig.name}</p>
          <p className="mt-2 max-w-xs text-sm text-gray-500">{siteConfig.slogan}</p>
          <p className="mt-4 text-sm text-gray-500">{siteConfig.contactEmail}</p>
        </div>

        <div>
          <p className="text-sm font-semibold text-grafite">Categorias</p>
          <ul className="mt-3 space-y-2 text-sm text-gray-500">
            {categories.slice(0, 5).map((c) => (
              <li key={c.slug}>
                <Link href={`/produtos?categoria=${c.slug}`} className="hover:text-brand">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-grafite">Ajuda</p>
          <ul className="mt-3 space-y-2 text-sm text-gray-500">
            <li>
              <Link href="/conta" className="hover:text-brand">
                Minha conta
              </Link>
            </li>
            <li>
              <Link href="/carrinho" className="hover:text-brand">
                Meu carrinho
              </Link>
            </li>
            <li>
              <Link href="/produtos" className="hover:text-brand">
                Catálogo
              </Link>
            </li>
            <li>
              <Link href="/categorias" className="hover:text-brand">
                Categorias
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-grafite">Sobre</p>
          <p className="mt-3 text-sm text-gray-500">
            E-commerce de eletrônicos com dropshipping. Compra segura, LGPD e suporte humano.
          </p>
        </div>
      </Container>

      <div className="border-t border-gray-200">
        <Container className="py-4 text-xs text-gray-400">
          © {currentYear} {siteConfig.name}. Todos os direitos reservados. Fundação (Fase 1) +
          Frontend (Fase 2) implementados; demais fases seguem.
        </Container>
      </div>
    </footer>
  );
}

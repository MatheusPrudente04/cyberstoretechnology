import Link from "next/link";
import { User } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SearchBar } from "@/components/layout/search-bar";
import { CartBadge } from "@/components/layout/cart-badge";
import { BrandLogo } from "@/components/layout/brand-logo";
import { siteConfig } from "@/config/site";

/**
 * Cabeçalho da loja: fundo grafite da marca, logo oficial, busca e ações.
 * Links com sublinhado animado (.nav-link) e efeito de vidro ao rolar.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand/20 bg-grafite/90 text-white shadow-[0_8px_30px_-12px_rgb(0_120_240/0.45)] backdrop-blur-md">
      <Container className="flex h-18 items-center gap-4 py-2">
        <BrandLogo />

        <nav aria-label="Principal" className="hidden items-center gap-6 pl-4 text-sm font-medium text-white/80 lg:flex">
          {siteConfig.nav
            .filter((item) => item.href !== "/conta")
            .map((item) => (
              <Link key={item.href} href={item.href} className="nav-link hover:text-neon">
                {item.label}
              </Link>
            ))}
        </nav>

        <div className="hidden flex-1 md:block">
          <SearchBar />
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Link
            href="/conta"
            className="nav-link hidden items-center gap-1 text-white/90 transition-colors hover:text-neon sm:flex"
            aria-label="Minha conta"
          >
            <User className="h-5 w-5" />
            <span className="hidden xl:inline">Conta</span>
          </Link>
          <CartBadge />
        </div>
      </Container>

      <div className="border-t border-white/10 md:hidden">
        <Container className="py-2">
          <SearchBar />
        </Container>
      </div>
    </header>
  );
}

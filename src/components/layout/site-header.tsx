import Link from "next/link";
import { User } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SearchBar } from "@/components/layout/search-bar";
import { CartBadge } from "@/components/layout/cart-badge";
import { siteConfig } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <Container className="flex h-16 items-center gap-4">
        <Link href="/" className="flex items-center gap-2" aria-label={siteConfig.name}>
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand font-bold text-white">
            CS
          </span>
          <span className="hidden text-lg font-bold tracking-tight text-grafite sm:block">
            {siteConfig.name}
          </span>
        </Link>

        <div className="hidden flex-1 md:block">
          <SearchBar />
        </div>

        <nav className="flex items-center gap-3 text-sm">
          <Link
            href="/conta"
            className="hidden items-center gap-1 text-grafite transition-colors hover:text-brand sm:flex"
            aria-label="Minha conta"
          >
            <User className="h-5 w-5" />
            <span className="hidden lg:inline">Conta</span>
          </Link>
          <CartBadge />
        </nav>
      </Container>

      <div className="border-t border-gray-100 md:hidden">
        <Container className="py-2">
          <SearchBar />
        </Container>
      </div>
    </header>
  );
}

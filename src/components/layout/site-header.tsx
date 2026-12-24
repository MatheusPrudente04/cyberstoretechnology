import Link from "next/link";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

/**
 * Cabeçalho mínimo da Fase 1 (Fundação).
 * Menu completo, busca e contas chegam na Fase 2 (Frontend).
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2" aria-label={siteConfig.name}>
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand font-bold text-white">
            CS
          </span>
          <span className="text-lg font-bold tracking-tight text-grafite">
            {siteConfig.name}
          </span>
        </Link>
        <span className="hidden text-sm text-gray-500 sm:block">{siteConfig.slogan}</span>
      </Container>
    </header>
  );
}

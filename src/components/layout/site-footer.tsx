import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

// Avaliado uma vez no build (escopo de módulo) para não quebrar a
// pré-renderização estática do Cache Components (Next 16).
const currentYear = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="border-t border-gray-200 bg-gray-light">
      <Container className="py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-lg font-bold text-grafite">{siteConfig.name}</p>
            <p className="mt-1 max-w-sm text-sm text-gray-500">{siteConfig.slogan}</p>
          </div>
          <p className="text-xs text-gray-400">
            © {currentYear} {siteConfig.name}. Todos os direitos reservados.
            <br />
            Fundação implementada (Fase 1) — catálogo, carrinho e checkout nas próximas fases.
          </p>
        </div>
      </Container>
    </footer>
  );
}

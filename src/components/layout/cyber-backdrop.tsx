import { cn } from "@/lib/utils";

/**
 * Fundo animado da marca: grade ciano em movimento + halos azul/ciano + varredura.
 * Puro CSS (sem JS). `fixed` cobre a janela inteira enquanto o usuário rola.
 * Desligado automaticamente com prefers-reduced-motion.
 */
export function CyberBackdrop({ fixed = false }: { fixed?: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none inset-0 overflow-hidden",
        fixed ? "fixed z-0" : "absolute",
      )}
    >
      <div className="cyber-backdrop absolute inset-0 opacity-70" />
      <div className="cyber-glow -left-24 -top-24 h-96 w-96 bg-brand/40" />
      <div
        className="cyber-glow -bottom-32 right-0 h-[28rem] w-[28rem] bg-neon/25"
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="cyber-glow left-1/2 top-1/3 h-80 w-80 bg-brand-dark/30"
        style={{ animationDelay: "-3s" }}
      />
      <div className="cyber-scanline absolute inset-0" />
    </div>
  );
}

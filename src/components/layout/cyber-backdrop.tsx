/**
 * Fundo animado da marca: grade ciano em movimento + halos azul/ciano.
 * Puro CSS (sem JS), desligado automaticamente com prefers-reduced-motion.
 * Uso: dentro de um contêiner `relative overflow-hidden`.
 */
export function CyberBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="cyber-backdrop absolute inset-0 opacity-70" />
      <div
        className="cyber-glow -left-24 -top-24 h-72 w-72 bg-brand/50"
        style={{ animationDelay: "0s" }}
      />
      <div
        className="cyber-glow -bottom-24 right-0 h-80 w-80 bg-neon/30"
        style={{ animationDelay: "-6s" }}
      />
      <div className="cyber-scanline absolute inset-0" />
    </div>
  );
}

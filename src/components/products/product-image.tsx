import { cn } from "@/lib/utils";

const GRADIENTS = [
  "from-grafite to-[#1f2a44]",
  "from-brand to-brand-dark",
  "from-[#0ea5e9] to-[#2563eb]",
  "from-[#7c3aed] to-[#4f46e5]",
  "from-[#0d9488] to-[#0f766e]",
];

/**
 * Placeholder de imagem (Fase 2). Evita imagens externas não autorizadas.
 * Na Fase 3 será substituído por <Image> do Supabase Storage.
 */
export function ProductImage({
  name,
  brand,
  className,
}: {
  name: string;
  brand?: string;
  className?: string;
}) {
  const initial = (name || "P").trim().charAt(0).toUpperCase();
  const grad = GRADIENTS[name.length % GRADIENTS.length];
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br",
        grad,
        className,
      )}
      aria-hidden
    >
      <span className="select-none text-5xl font-black text-white/90">{initial}</span>
      {brand && (
        <span className="absolute bottom-2 right-3 text-xs font-medium text-white/70">
          {brand}
        </span>
      )}
    </div>
  );
}

import { cn, formatBRL } from "@/lib/utils";

export function Price({
  priceCents,
  compareAtCents,
  className,
}: {
  priceCents: number;
  compareAtCents?: number;
  className?: string;
}) {
  const hasDiscount = typeof compareAtCents === "number" && compareAtCents > priceCents;
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span className="text-xl font-bold text-grafite">{formatBRL(priceCents)}</span>
      {hasDiscount && (
        <span className="text-sm text-gray-400 line-through">
          {formatBRL(compareAtCents!)}
        </span>
      )}
    </div>
  );
}

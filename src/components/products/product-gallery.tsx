import { ProductImage } from "./product-image";

export function ProductGallery({ name, brand }: { name: string; brand?: string }) {
  return (
    <div>
      <ProductImage name={name} brand={brand} className="aspect-square w-full" />
      <p className="mt-2 text-center text-xs text-gray-400">
        Imagens de alta qualidade (galeria e zoom) serão carregadas do Supabase Storage na Fase 3.
      </p>
    </div>
  );
}

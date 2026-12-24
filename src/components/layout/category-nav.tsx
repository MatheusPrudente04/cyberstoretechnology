import Link from "next/link";
import { getCategories } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

export async function CategoryNav({ activeSlug }: { activeSlug?: string }) {
  const categories = await getCategories();
  return (
    <nav aria-label="Categorias" className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
        <Link
          href="/produtos"
          className={cn(
            "whitespace-nowrap rounded-md px-3 py-1.5 text-sm",
            !activeSlug
              ? "bg-gray-light font-medium text-grafite"
              : "text-gray-600 hover:bg-gray-light",
          )}
        >
          Todas
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/produtos?categoria=${c.slug}`}
            className={cn(
              "whitespace-nowrap rounded-md px-3 py-1.5 text-sm",
              activeSlug === c.slug
                ? "bg-gray-light font-medium text-grafite"
                : "text-gray-600 hover:bg-gray-light",
            )}
          >
            {c.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}

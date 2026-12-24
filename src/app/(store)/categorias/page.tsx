import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { getCategories } from "@/lib/data/catalog";

export const metadata = { title: "Categorias" };

export default async function CategoriasPage() {
  const categories = await getCategories();
  return (
    <Container className="py-12">
      <h1 className="text-3xl font-bold text-grafite">Categorias</h1>
      <p className="mt-2 text-gray-500">Explore nossos departamentos de tecnologia.</p>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.slug} href={`/produtos?categoria=${c.slug}`}>
            <Card className="transition hover:border-brand hover:shadow-md">
              <CardContent className="p-6">
                <p className="text-lg font-semibold text-grafite">{c.name}</p>
                <p className="mt-1 text-sm text-gray-500">{c.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </Container>
  );
}

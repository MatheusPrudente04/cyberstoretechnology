import { CategoryForm } from "@/components/admin/category-form";

export const metadata = { title: "Nova categoria" };

// Rota bloqueante: depende de sessão/JWT por request (docs Next: instant).
export const instant = false;

export default function NovaCategoriaPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-grafite">Nova categoria</h1>
      <div className="mt-6">
        <CategoryForm />
      </div>
    </div>
  );
}

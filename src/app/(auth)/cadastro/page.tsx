import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Criar conta" };

export default function CadastroPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-grafite">Criar conta</h1>
      <p className="mt-1 text-sm text-gray-500">Cadastro rápido para comprar e acompanhar pedidos.</p>

      <div className="mt-6">
        {configured ? <RegisterForm /> : <SupabaseNotConfigured context="auth" />}
      </div>

      <p className="mt-6 text-center text-sm text-gray-500">
        Já tem conta?{" "}
        <Link href="/login" className="font-medium text-brand hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}

import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-grafite">Entrar</h1>
      <p className="mt-1 text-sm text-gray-500">Acesse sua conta Cyber Store.</p>

      <div className="mt-6">{configured ? <LoginForm /> : <SupabaseNotConfigured context="auth" />}</div>

      <p className="mt-6 text-center text-sm text-gray-500">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-medium text-brand hover:underline">
          Criar conta
        </Link>
      </p>
    </div>
  );
}

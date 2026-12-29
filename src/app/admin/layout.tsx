import { Suspense } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/auth/logout-button";
import { PageBackBar } from "@/components/layout/page-back-bar";
import { SupabaseNotConfigured } from "@/components/auth/not-configured";
import { getAdminSession } from "@/lib/auth/admin";
import { getMfaState } from "@/lib/auth/mfa";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Guarda do painel admin (Fase 4).
 * - Sem Supabase: aviso honesto (nada de painel fictício).
 * - Sem sessão → /login; sem papel manager/admin → /conta.
 * `instant = false`: a rota depende de cookies/JWT a cada request.
 */
export const instant = false;

export const metadata = { title: { default: "Admin", template: "%s · Admin · Cyber Store" } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <Container className="py-16">
        <h1 className="mb-6 text-3xl font-bold text-grafite">Painel administrativo</h1>
        <SupabaseNotConfigured context="conta" />
      </Container>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}

async function AdminShell({ children }: { children: ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect("/login");
  if (session.role !== "manager" && session.role !== "admin") redirect("/conta");

  // Painel exige verificação em dois fatores nesta sessão (aal2).
  const mfa = await getMfaState();
  if (mfa.aal !== "aal2") redirect("/admin-seguranca");

  return (
    <div className="min-h-screen bg-gray-light">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <Container className="flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="grid h-8 w-8 place-items-center rounded-lg bg-grafite text-sm font-bold text-white"
              aria-label="Voltar para a loja"
            >
              CS
            </Link>
            <span className="font-semibold text-grafite">Painel administrativo</span>
            <span className="rounded bg-brand/10 px-2 py-0.5 text-xs font-semibold uppercase text-brand">
              {session.role}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden max-w-52 truncate text-sm text-gray-500 sm:block">
              {session.email}
            </span>
            <LogoutButton />
          </div>
        </Container>
        <AdminNav />
      </header>
      <Suspense fallback={null}><PageBackBar /></Suspense>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

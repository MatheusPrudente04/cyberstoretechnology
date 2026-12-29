"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Botão "Voltar" reutilizável.
 * Usa o histórico do navegador; se a página foi aberta direto (sem histórico),
 * leva ao `fallbackHref` para nunca deixar o usuário preso.
 */
export function BackButton({
  fallbackHref = "/",
  label = "Voltar",
  className,
}: {
  fallbackHref?: string;
  label?: string;
  className?: string;
}) {
  const router = useRouter();

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (typeof window !== "undefined" && window.history.length > 1) {
      e.preventDefault();
      router.back();
    }
  }

  return (
    <Link
      href={fallbackHref}
      onClick={handleClick}
      className={cn(
        "back-btn group inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-grafite shadow-sm transition-all hover:border-brand hover:text-brand hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
        className,
      )}
    >
      <ArrowLeft className="back-arrow h-4 w-4" aria-hidden />
      {label}
    </Link>
  );
}

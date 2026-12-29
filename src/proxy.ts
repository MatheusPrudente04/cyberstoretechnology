import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Proxy do Next.js 16 (antigo `middleware.ts` — renomeado no Next 16).
 * Roda antes da renderização: refresca a sessão Supabase e protege rotas.
 * Documentação: https://nextjs.org/docs/app/api-reference/file-conventions/proxy
 */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Exceto assets estáticos (arquivos do Next, imagens e favicon).
     * Mantém cobertos: páginas, /api/* e demais rotas dinâmicas.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { requireSupabaseConfig } from "./config";

/**
 * Cliente Supabase para Server Components, Route Handlers e Server Logic.
 * Um novo cliente por request (precisa dos cookies daquele request).
 *
 * `setAll` é chamado quando a lib precisa escrever cookies (ex.: refresh de
 * token). Em Server Components não é possível escrever cookies — por isso o
 * try/catch silencioso: quem refresca a sessão é o proxy.ts (Fase 3).
 */
export async function createClient() {
  const { url, publishableKey } = requireSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Chamado a partir de um Server Component — ignorado de propósito;
          // o proxy.ts cuida do refresh da sessão.
        }
      },
    },
  });
}

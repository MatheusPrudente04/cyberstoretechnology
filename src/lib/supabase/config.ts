/**
 * Configuração do Supabase lida do ambiente (Fase 3).
 *
 * - NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY são
 *   embutidas no build (inlined) e seguras para o cliente.
 * - Aceitamos também o legado NEXT_PUBLIC_SUPABASE_ANON_KEY como alternativa
 *   à publishable key (chaves antigas continuam válidas).
 * - SUPABASE_SERVICE_ROLE_KEY é SOMENTE servidor e nunca é lida aqui para o
 *   lado do cliente (usada apenas em Route Handlers/admin, Fase 4+).
 *
 * Sem credenciais, o app continua funcionando com o catálogo DEMO e as rotas
 * de autenticação respondem 503 com instruções — nunca simulam login.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfig = {
  url,
  publishableKey,
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
} as const;

/** true quando URL + chave pública estão definidas. */
export function isSupabaseConfigured(): boolean {
  return Boolean(url && publishableKey);
}

/** Para uso em código que só roda quando configurado; lança erro explicativo. */
export function requireSupabaseConfig(): { url: string; publishableKey: string } {
  if (!url || !publishableKey) {
    throw new Error(
      "Supabase não configurado. Defina NEXT_PUBLIC_SUPABASE_URL e " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY em .env.local — veja docs/supabase-setup.md.",
    );
  }
  return { url, publishableKey };
}

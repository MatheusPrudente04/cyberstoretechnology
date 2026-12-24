import { createBrowserClient } from "@supabase/ssr";
import { requireSupabaseConfig } from "./config";

/**
 * Cliente Supabase para Client Components (navegador).
 * Padrão oficial: `createBrowserClient` usa singleton — crie quantas vezes
 * precisar que haverá apenas uma instância.
 * Só chame quando `isSupabaseConfigured()` for true.
 */
export function createClient() {
  const { url, publishableKey } = requireSupabaseConfig();
  return createBrowserClient(url, publishableKey);
}

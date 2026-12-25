import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "./config";

/**
 * Atualiza a sessão Supabase em cada request coberto pelo matcher do proxy.
 *
 * Padrão oficial (docs Supabase "Create a Supabase client for SSR"):
 * 1. cria o client com cookies do request;
 * 2. chama `supabase.auth.getClaims()` — verifica a assinatura do JWT (NUNCA
 *    use getSession() no servidor: ele confia no cookie);
 * 3. devolve `supabaseResponse` com os cookies atualizados + headers de
 *    cache (sem eles um CDN pode cachear a resposta vazada com a sessão).
 *
 * Sem Supabase configurado, apenas repassa o request (modo demo).
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    return supabaseResponse;
  }

  const { url, publishableKey } = {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    publishableKey:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  };

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // NÃO coloque código entre createServerClient e getClaims().
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;

  const isAuthPage = request.nextUrl.pathname === "/login" || request.nextUrl.pathname === "/cadastro";
  const isProtected =
    request.nextUrl.pathname.startsWith("/conta") ||
    request.nextUrl.pathname.startsWith("/checkout");

  // Usuário logado em página de auth → painel.
  if (claims && isAuthPage) {
    return NextResponse.redirect(new URL("/conta", request.url));
  }

  // Sem sessão em rota protegida → login.
  if (!claims && isProtected) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return supabaseResponse;
}

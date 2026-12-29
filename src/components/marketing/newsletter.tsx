"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export function Newsletter() {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "done">("idle");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    // Fase 16 (Marketing): integrar com Resend / lista real.
    // Por ora NÃO enviamos o e-mail a nenhum serviço externo.
    setStatus("done");
  }

  return (
    <section className="bg-grafite text-white">
      <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
        <h2 className="text-2xl font-bold">Receba novidades e ofertas</h2>
        <p className="mt-2 text-gray-300">
          Seja avisado sobre lançamentos e promoções da Cyber Store.
        </p>
        {status === "done" ? (
          <p className="mx-auto mt-6 max-w-md rounded-lg bg-white/10 px-4 py-3 text-sm">
            Obrigado! O cadastro de newsletter será ativado na Fase 16 (Marketing). Seu e-mail
            não foi enviado a nenhum serviço externo.
          </p>
        ) : (
          <form
            onSubmit={onSubmit}
            className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              aria-label="Seu e-mail"
              className="h-11 flex-1 rounded-lg border border-white/20 bg-white/10 px-3 text-white outline-none transition-colors placeholder-white/50 focus:border-brand-light"
            />
            <Button type="submit" className="bg-brand-light text-grafite hover:bg-white">
              Inscrever
            </Button>
          </form>
        )}
        <p className="mt-3 text-xs text-gray-400">Respeitamos a LGPD. Sem spam.</p>
      </div>
    </section>
  );
}

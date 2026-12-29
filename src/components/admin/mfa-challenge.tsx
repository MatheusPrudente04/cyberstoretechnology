"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

type Phase = "loading" | "verify" | "error";

/**
 * Fluxo de MFA (TOTP) do admin:
 * - sem fator verificado → cadastra um app autenticador (QR code) e confirma o 1º código;
 * - com fator verificado → pede o código de 6 dígitos do app.
 * Ao verificar, a sessão sobe para aal2 e o usuário vai para /admin.
 */
export function MfaChallenge({
  hasVerifiedFactor,
  email,
}: {
  hasVerifiedFactor: boolean;
  email: string | null;
}) {
  const router = useRouter();
  const [phase, setPhase] = React.useState<Phase>("loading");
  const [qr, setQr] = React.useState<string | null>(null);
  const [secret, setSecret] = React.useState<string | null>(null);
  const [factorId, setFactorId] = React.useState<string | null>(null);
  const [challengeId, setChallengeId] = React.useState<string | null>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const supabase = React.useMemo(() => createClient(), []);

  const startChallenge = React.useCallback(
    async (id: string) => {
      const { data, error: err } = await supabase.auth.mfa.challenge({ factorId: id });
      if (err || !data) {
        setError("Não foi possível iniciar a verificação. Atualize a página e tente de novo.");
        setPhase("error");
        return;
      }
      setFactorId(id);
      setChallengeId(data.id);
      setPhase("verify");
    },
    [supabase],
  );

  const startEnroll = React.useCallback(async () => {
    // Remove cadastros pendentes (não confirmados) de tentativas anteriores.
    const { data: list } = await supabase.auth.mfa.listFactors();
    for (const f of list?.totp ?? []) {
      if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    }

    const { data, error: err } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Cyber Store Admin",
    });
    if (err || !data) {
      setError("Não foi possível criar o cadastro do app autenticador.");
      setPhase("error");
      return;
    }
    setQr(data.totp.qr_code);
    setSecret(data.totp.secret);
    await startChallenge(data.id);
  }, [supabase, startChallenge]);

  React.useEffect(() => {
    if (hasVerifiedFactor) {
      (async () => {
        const { data: list } = await supabase.auth.mfa.listFactors();
        const verified = (list?.totp ?? []).find((f) => f.status === "verified");
        if (!verified) return startEnroll();
        await startChallenge(verified.id);
      })();
    } else {
      startEnroll();
    }
  }, [hasVerifiedFactor, supabase, startEnroll, startChallenge]);

  async function onVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId || !challengeId) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.mfa.verify({
      factorId,
      challengeId,
      code: code.trim(),
    });
    setBusy(false);
    if (err) {
      setError("Código incorreto ou expirado. Confira o app e tente de novo.");
      // Código expira em ~30s: gera um novo desafio para a próxima tentativa.
      await startChallenge(factorId);
      setCode("");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-neon/20 bg-white/[0.04] p-8 shadow-[0_0_40px_rgb(0_120_240/0.25)] backdrop-blur">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-brand/20 text-neon">
          <ShieldCheck className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <h1 className="text-xl font-bold text-white">Verificação em dois fatores</h1>
          <p className="text-sm text-slate-400">{email ?? "Administrador"}</p>
        </div>
      </div>

      {phase === "loading" && <p className="text-sm text-slate-400">Preparando verificação…</p>}

      {phase !== "loading" && phase !== "error" && !hasVerifiedFactor && qr && (
        <div className="mb-6 space-y-3 text-sm text-slate-300">
          <p className="flex items-center gap-2 font-medium text-white">
            <Smartphone className="h-4 w-4 text-neon" aria-hidden /> 1. Cadastre no app autenticador
          </p>
          <p>Abra Google Authenticator, Microsoft Authenticator ou similar e escaneie o QR code:</p>
          <div className="mx-auto w-44 rounded-lg bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- QR gerado pelo Supabase (SVG data URI) */}
            <img src={qr} alt="QR code para o app autenticador" className="h-full w-full" />
          </div>
          {secret && (
            <p className="break-all text-center text-xs text-slate-400">
              Não consegue escanear? Código manual: <span className="font-mono text-slate-200">{secret}</span>
            </p>
          )}
        </div>
      )}

      {(phase === "verify" || (phase === "error" && factorId)) && (
        <form onSubmit={onVerify} className="space-y-4">
          <label htmlFor="mfa-code" className="block text-sm font-medium text-white">
            {hasVerifiedFactor ? "Código do app" : "2. Digite o código de 6 dígitos"}
          </label>
          <input
            id="mfa-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="000000"
            className="h-12 w-full rounded-lg border border-neon/30 bg-grafite px-4 text-center font-mono text-2xl tracking-[0.4em] text-white outline-none transition focus:border-neon focus:shadow-[0_0_0_3px_rgb(0_216_240/0.25)]"
          />
          <Button type="submit" size="lg" className="w-full" disabled={busy || code.length !== 6}>
            {busy ? "Verificando…" : "Confirmar e entrar"}
          </Button>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

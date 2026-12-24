"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Botão de exclusão genérico p/ painel admin: confirma com o usuário,
 * chama a API DELETE e atualiza a página. Erros são exibidos (nunca silenciados).
 */
export function ApiDeleteButton({
  apiPath,
  confirmMessage,
  label = "Excluir",
}: {
  apiPath: string;
  confirmMessage: string;
  label?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    if (!window.confirm(confirmMessage)) return;
    setBusy(true);
    try {
      const res = await fetch(apiPath, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        window.alert(data.error ?? "Não foi possível excluir.");
        return;
      }
      router.refresh();
    } catch {
      window.alert("Falha de conexão. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="text-sm text-red-600 hover:underline disabled:opacity-50"
    >
      {busy ? "Excluindo…" : label}
    </button>
  );
}

import type { ReactNode } from "react";

/** Classes compartilhadas dos campos de autenticação. */
export const authInputCls =
  "h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-grafite outline-none transition-colors placeholder:text-gray-400 focus:border-brand";

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-grafite">{label}</span>
      {children}
      {error && (
        <span className="mt-1 block text-xs text-red-600" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

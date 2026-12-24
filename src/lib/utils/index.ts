import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Mescla classes condicionais (clsx) e resolve conflitos do Tailwind
 * (tailwind-merge). Padrão para toda a aplicação.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formata um valor em CENTAVOS INTEIROS para o padrão BRL (R$).
 * O modelo de dados usa centavos para evitar erros de ponto flutuante.
 */
export function formatBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

/** Converte reais (number) -> centavos inteiros (sem float). */
export function toCents(value: number): number {
  return Math.round(value * 100);
}

/**
 * Converte texto em BRL para centavos inteiros.
 * Aceita "129", "129,90", "129.99" e "1.299,90".
 */
export function parseBRLToCents(input: string): number {
  const trimmed = input.trim();
  const normalized = trimmed.includes(",")
    ? trimmed.replace(/\./g, "").replace(",", ".")
    : trimmed;
  return Math.round(Number(normalized) * 100);
}

/** Converte centavos inteiros -> reais (number, 2 casas). */
export function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}

/** Aplica máscara de CEP: 00000-000. */
export function formatCEP(cep: string): string {
  const digits = cep.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

/** Gera slug amigável para pt-BR (remove acentos e espaços). */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Cable,
  Gamepad2,
  HardDrive,
  Headphones,
  House,
  Laptop,
  Package,
  Smartphone,
  Speaker,
  Watch,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type CategoryItem = { slug: string; name: string };

/** Ícone por nome de categoria (fallback: pacote). */
const ICONS: Array<[RegExp, LucideIcon]> = [
  [/fone/i, Headphones],
  [/[áa]udio|caixa/i, Speaker],
  [/celular/i, Smartphone],
  [/inform[áa]tica/i, Laptop],
  [/gamer/i, Gamepad2],
  [/smartwatch|rel[óo]gio/i, Watch],
  [/casa/i, House],
  [/cabo|carregador/i, Cable],
  [/armazen/i, HardDrive],
];

function iconFor(name: string): LucideIcon {
  return ICONS.find(([re]) => re.test(name))?.[1] ?? Package;
}

const chipBase =
  "group relative flex shrink-0 snap-start items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-grafite";

/**
 * Barra de categorias da loja: chips com ícone, destaque neon na categoria
 * ativa, setas de rolagem e faixas de esmaecimento nas bordas.
 */
export function CategoryNavBar({
  items,
  activeSlug,
}: {
  items: CategoryItem[];
  activeSlug?: string;
}) {
  const scroller = React.useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = React.useState(false);
  const [canRight, setCanRight] = React.useState(false);

  const update = React.useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  React.useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update, items.length]);

  function scrollByStep(dir: 1 | -1) {
    scroller.current?.scrollBy({ left: dir * 280, behavior: "smooth" });
  }

  const allActive = !activeSlug;

  return (
    <nav
      aria-label="Categorias"
      className="relative border-b border-white/10 bg-grafite/70 backdrop-blur-md"
    >
      <div className="relative mx-auto max-w-7xl px-10 sm:px-12">
        {canLeft && (
          <>
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-grafite to-transparent" />
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              aria-label="Rolar categorias para a esquerda"
              className="absolute left-1 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-neon/40 bg-grafite text-neon shadow-[0_0_12px_rgb(0_216_240/0.35)] transition-transform hover:scale-110"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </>
        )}
        {canRight && (
          <>
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-grafite to-transparent" />
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              aria-label="Rolar categorias para a direita"
              className="absolute right-1 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-neon/40 bg-grafite text-neon shadow-[0_0_12px_rgb(0_216_240/0.35)] transition-transform hover:scale-110"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        <div
          ref={scroller}
          onScroll={update}
          className="flex snap-x snap-mandatory gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Link
            href="/produtos"
            aria-current={allActive ? "page" : undefined}
            className={cn(
              chipBase,
              allActive
                ? "border-neon/70 bg-brand text-white shadow-[0_0_20px_rgb(0_216_240/0.45)]"
                : "border-white/10 bg-white/5 text-white/80 hover:border-neon/50 hover:bg-white/10 hover:text-white",
            )}
          >
            <Package className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
            Todas
          </Link>

          {items.map((c) => {
            const Icon = iconFor(c.name);
            const active = activeSlug === c.slug;
            return (
              <Link
                key={c.slug}
                href={`/produtos?categoria=${c.slug}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  chipBase,
                  active
                    ? "border-neon/70 bg-brand text-white shadow-[0_0_20px_rgb(0_216_240/0.45)]"
                    : "border-white/10 bg-white/5 text-white/80 hover:border-neon/50 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 group-hover:text-neon" />
                {c.name}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

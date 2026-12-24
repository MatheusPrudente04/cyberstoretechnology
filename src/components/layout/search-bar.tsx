"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import * as React from "react";

export function SearchBar({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const [value, setValue] = React.useState(defaultValue);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    router.push(q ? `/produtos?q=${encodeURIComponent(q)}` : "/produtos");
  }

  return (
    <form onSubmit={onSubmit} role="search" className="relative w-full">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Buscar produtos, marcas..."
        aria-label="Buscar produtos"
        className="h-10 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 text-sm text-grafite outline-none transition-colors focus:border-brand"
      />
    </form>
  );
}

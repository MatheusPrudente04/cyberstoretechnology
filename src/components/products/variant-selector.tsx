"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function VariantSelector({
  options,
  value,
  onChange,
}: {
  options: { name: string; values: string[] };
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-grafite">
        {options.name}: <span className="text-gray-500">{value}</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.values.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm transition-colors",
              value === v
                ? "border-brand bg-brand/10 text-brand"
                : "border-gray-300 text-grafite hover:border-brand",
            )}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QTY_PER_ITEM } from "@/lib/constants";

interface Props {
  value: number;
  onChange: (next: number) => void;
  label?: string;
  size?: "md" | "sm";
}

export function QuantityStepper({ value, onChange, label = "Quantity", size = "md" }: Props) {
  const dim = size === "sm" ? "h-8 w-8" : "h-11 w-11";
  return (
    <div className="inline-flex items-center rounded-xl border border-ink-900/20 bg-white" role="group" aria-label={label}>
      <button
        type="button"
        className={`${dim} flex items-center justify-center rounded-l-lg hover:bg-sand-100 disabled:opacity-40`}
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={`${dim} flex items-center justify-center rounded-r-lg hover:bg-sand-100 disabled:opacity-40`}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY_PER_ITEM}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

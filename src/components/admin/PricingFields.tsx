"use client";

import { useState } from "react";
import { formatINR } from "@/lib/format";
import { calculatePricing } from "@/lib/pricing";
import type { MarginType } from "@/types";

interface Props {
  meeshoCost: number;
  marginType: MarginType;
  marginValue: number;
  mrp: number | null;
  onChange: (next: { marginType: MarginType; marginValue: number }) => void;
}

/** Margin (₹ or %) and exact selling price, kept in sync. Typing a price switches to a fixed margin. */
export function PricingFields({ meeshoCost, marginType, marginValue, mrp, onChange }: Props) {
  // While the price box is focused, show what was typed rather than the recomputed price.
  const [priceDraft, setPriceDraft] = useState<string | null>(null);
  const result = calculatePricing({ meeshoCost, marginType, marginValue, mrp });

  const setPrice = (raw: string) => {
    setPriceDraft(raw);
    const price = Number(raw);
    if (Number.isFinite(price)) {
      onChange({ marginType: "fixed", marginValue: Math.max(0, Math.round(price) - meeshoCost) });
    }
  };

  return (
    <div className="space-y-1.5 text-xs">
      <div className="flex items-center gap-1">
        <select
          aria-label="Margin type"
          value={marginType}
          onChange={(e) => {
            setPriceDraft(null);
            onChange({ marginType: e.target.value as MarginType, marginValue });
          }}
          className="field w-16 px-1 py-1 text-xs md:text-xs"
        >
          <option value="fixed">₹</option>
          <option value="percentage">%</option>
        </select>
        <input
          aria-label="Margin value"
          type="number"
          min={0}
          value={marginValue}
          onChange={(e) => {
            setPriceDraft(null);
            onChange({ marginType, marginValue: Math.max(0, Number(e.target.value) || 0) });
          }}
          className="field w-20 py-1 text-xs md:text-xs"
        />
      </div>
      <label className="flex items-center gap-1">
        Price ₹
        <input
          aria-label="Selling price"
          type="number"
          min={meeshoCost}
          value={priceDraft ?? String(result.sellingPrice)}
          onChange={(e) => setPrice(e.target.value)}
          onBlur={() => setPriceDraft(null)}
          className="field w-24 py-1 text-xs md:text-xs"
        />
      </label>
      <p className={result.profitPerUnit > 0 ? "text-green-700" : "text-red-700"}>
        Profit {formatINR(result.profitPerUnit)} · MRP {formatINR(result.mrp)}
      </p>
    </div>
  );
}

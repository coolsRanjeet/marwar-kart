"use client";

import { Truck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { estimateDelivery, formatDeliveryWindow } from "@/lib/shipping";

export function PincodeChecker() {
  const [pincode, setPincode] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const check = (e: FormEvent) => {
    e.preventDefault();
    const estimate = estimateDelivery(pincode.trim());
    if (!estimate) {
      setResult({ ok: false, text: "Enter a valid 6-digit PIN code." });
      return;
    }
    setResult({
      ok: true,
      text: `Delivery to ${estimate.region} by ${formatDeliveryWindow(estimate)}. Cash on Delivery available.`,
    });
  };

  return (
    <form onSubmit={check} className="rounded-xl border border-ink-900/10 bg-white p-3">
      <label htmlFor="pincode-check" className="flex items-center gap-2 text-sm font-semibold">
        <Truck className="h-4 w-4 text-brand-600" /> Check delivery
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="pincode-check"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, ""));
            setResult(null);
          }}
          placeholder="Enter 6-digit PIN code"
          className="field"
        />
        <button type="submit" className="btn-dark">
          Check
        </button>
      </div>
      {result && (
        <p className={`mt-2 text-sm ${result.ok ? "text-green-700" : "text-red-700"}`} role="status">
          {result.text}
        </p>
      )}
    </form>
  );
}

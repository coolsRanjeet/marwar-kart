"use client";

import { useStoreSettings } from "@/lib/settings-context";
import { formatINR } from "@/lib/format";

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const { freeShippingThreshold: threshold } = useStoreSettings();
  const remaining = Math.max(0, threshold - subtotal);
  const pct = threshold === 0 ? 100 : Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <div>
      <p className="text-sm">
        {remaining === 0 ? (
          <span className="font-semibold text-brand-700">You&apos;ve unlocked free delivery!</span>
        ) : (
          <>
            Add <span className="font-semibold">{formatINR(remaining)}</span> more for{" "}
            <span className="font-semibold">free delivery</span>
          </>
        )}
      </p>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand-200"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progress to free delivery"
      >
        <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

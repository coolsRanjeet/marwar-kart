import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatINR } from "@/lib/format";

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div>
      <p className="text-sm">
        {remaining === 0 ? (
          <span className="font-semibold text-green-700">You&apos;ve unlocked free delivery!</span>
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
        <div
          className={`h-full rounded-full transition-all ${remaining === 0 ? "bg-green-600" : "bg-brand-500"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

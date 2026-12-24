"use client";

import { ShoppingBag, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { SafeImage } from "@/components/SafeImage";
import { FreeShippingBar } from "@/components/store/FreeShippingBar";
import { QuantityStepper } from "@/components/store/QuantityStepper";
import { useCart } from "@/lib/cart-context";
import { formatINR } from "@/lib/format";
import { computeShippingFee } from "@/lib/shipping";

export function CartDrawer() {
  const { items, hydrated, subtotal, isOpen, closeCart, setQuantity, removeItem } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [isOpen, closeCart]);

  const shipping = computeShippingFee(subtotal);

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? "" : "pointer-events-none"}`} aria-hidden={!isOpen}>
      <div
        className={`absolute inset-0 bg-black/50 transition-opacity ${isOpen ? "opacity-100" : "opacity-0"}`}
        onClick={closeCart}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        inert={!isOpen}
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-sand-50 shadow-xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-ink-900/10 px-4 py-3">
          <h2 className="font-display text-lg font-bold">Your Cart</h2>
          <button type="button" onClick={closeCart} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-sand-200" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {!hydrated || items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingBag className="h-10 w-10 text-ink-400" />
            <p className="font-medium">Your cart is empty</p>
            <Link href="/products" onClick={closeCart} className="btn-primary">
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-ink-900/10 px-4 py-3">
              <FreeShippingBar subtotal={subtotal} />
            </div>
            <ul className="flex-1 divide-y divide-ink-900/10 overflow-y-auto px-4">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 py-4">
                  <Link href={`/products/${item.slug}`} onClick={closeCart} className="shrink-0">
                    <SafeImage src={item.image} alt={item.title} className="h-20 w-20 rounded-lg object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item.slug}`} onClick={closeCart} className="line-clamp-2 text-sm font-medium">
                      {item.title}
                    </Link>
                    {(item.size || item.color) && (
                      <p className="mt-0.5 text-xs text-ink-500">{[item.size && `Size ${item.size}`, item.color].filter(Boolean).join(" · ")}</p>
                    )}
                    <p className="mt-1 text-sm font-semibold">{formatINR(item.unitPrice * item.quantity)}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <QuantityStepper size="sm" value={item.quantity} onChange={(q) => setQuantity(item.key, q)} label={`Quantity for ${item.title}`} />
                      <button type="button" onClick={() => removeItem(item.key)} className="flex h-9 items-center gap-1 px-2 text-xs text-ink-500 hover:text-red-700" aria-label={`Remove ${item.title}`}>
                        <Trash2 className="h-4 w-4" /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-2 border-t border-ink-900/10 bg-white px-4 py-4">
              <div className="flex justify-between text-sm">
                <span className="text-ink-500">Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-500">Delivery</span>
                <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
              </div>
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>{formatINR(subtotal + shipping)}</span>
              </div>
              <Link href="/checkout" onClick={closeCart} className="btn-primary w-full">
                Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

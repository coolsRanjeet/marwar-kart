"use client";

import { MessageCircle, ShoppingBag, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Accordion } from "@/components/store/Accordion";
import { PincodeChecker } from "@/components/store/PincodeChecker";
import { QuantityStepper } from "@/components/store/QuantityStepper";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/constants";
import { useCart } from "@/lib/cart-context";
import { formatINR } from "@/lib/format";
import { discountPercent } from "@/lib/pricing";
import { buildWhatsAppUrl, openExternal, productWhatsAppText } from "@/lib/whatsapp";
import type { PublicProduct } from "@/types";

function OptionGroup({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  error: boolean;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">
        {label}
        {value && <span className="ml-2 font-normal text-ink-500">{value}</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            aria-pressed={value === opt}
            className={`chip min-w-11 justify-center ${value === opt ? "chip-active" : ""}`}
          >
            {opt}
          </button>
        ))}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-700">Please select a {label.toLowerCase()}.</p>}
    </fieldset>
  );
}

export function ProductPurchasePanel({ product }: { product: PublicProduct }) {
  const router = useRouter();
  const { addItem, openCart } = useCart();
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [showErrors, setShowErrors] = useState(false);

  const needsSize = product.sizes.length > 0;
  const needsColor = product.colors.length > 0;
  const off = discountPercent(product.sellingPrice, product.mrp);

  const validate = () => {
    if ((needsSize && !size) || (needsColor && !color)) {
      setShowErrors(true);
      return false;
    }
    return true;
  };

  const handleAdd = () => {
    if (!validate()) return;
    addItem({ product, size, color, quantity });
    openCart();
  };

  const handleBuyNow = () => {
    if (!validate()) return;
    addItem({ product, size, color, quantity });
    router.push("/checkout");
  };

  const handleWhatsApp = () => {
    const text = productWhatsAppText({
      title: product.title,
      slug: product.slug,
      price: product.sellingPrice,
      quantity,
      size,
      color,
      origin: window.location.origin,
    });
    openExternal(buildWhatsAppUrl(text));
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-ink-400">{product.category}</p>
        <h1 className="mt-1 font-display text-2xl font-bold leading-snug sm:text-3xl">{product.title}</h1>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-3xl font-bold">{formatINR(product.sellingPrice)}</span>
          {product.mrp > product.sellingPrice && (
            <>
              <span className="text-base text-ink-400 line-through">{formatINR(product.mrp)}</span>
              <span className="rounded bg-green-100 px-2 py-0.5 text-sm font-semibold text-green-800">{off}% off</span>
            </>
          )}
        </p>
        <p className="mt-1 text-xs text-ink-500">Inclusive of all taxes.</p>
      </div>

      {needsSize && <OptionGroup label="Size" options={product.sizes} value={size} onChange={setSize} error={showErrors && !size} />}
      {needsColor && <OptionGroup label="Color" options={product.colors} value={color} onChange={setColor} error={showErrors && !color} />}

      <div className="flex items-center gap-4">
        <span className="text-sm font-semibold">Quantity</span>
        <QuantityStepper value={quantity} onChange={setQuantity} />
      </div>

      {/* Sticky above the mobile bottom nav, inline on larger screens. */}
      <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-20 border-t border-ink-900/10 bg-white p-3 md:static md:z-auto md:border-0 md:bg-transparent md:p-0">
        {product.inStock ? (
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3">
            <button type="button" onClick={handleAdd} className="btn-outline">
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </button>
            <button type="button" onClick={handleBuyNow} className="btn-primary">
              <Zap className="h-4 w-4" /> Buy Now
            </button>
          </div>
        ) : (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-800">Currently out of stock</p>
        )}
      </div>

      <button type="button" onClick={handleWhatsApp} className="btn-whatsapp w-full">
        <MessageCircle className="h-5 w-5" /> {product.inStock ? "Order on WhatsApp" : "Ask on WhatsApp"}
      </button>

      <PincodeChecker />

      <div className="border-t border-ink-900/10">
        <Accordion title="Product Details" defaultOpen>
          <p>{product.description}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>Category: {product.category}</li>
            {needsSize && <li>Sizes: {product.sizes.join(", ")}</li>}
            {needsColor && <li>Colors: {product.colors.join(", ")}</li>}
          </ul>
        </Accordion>
        <Accordion title="Shipping Info">
          <p>
            Orders are dispatched within 1-2 business days and delivered in 3-9 days across India. Delivery is free above{" "}
            {formatINR(FREE_SHIPPING_THRESHOLD)}; otherwise a flat {formatINR(SHIPPING_FEE)} applies. Cash on Delivery is available on all orders.
          </p>
        </Accordion>
        <Accordion title="Return Policy">
          <p>
            Not happy? Request a return or exchange within 7 days of delivery. Items must be unused with tags and original packaging.
            Record an unboxing video for damage or wrong-item claims so we can resolve it quickly.
          </p>
        </Accordion>
      </div>
    </div>
  );
}

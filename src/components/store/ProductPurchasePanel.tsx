"use client";

import { Heart, MessageCircle, ShoppingBag, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Accordion } from "@/components/store/Accordion";
import { OptionGroup } from "@/components/store/OptionGroup";
import { PincodeChecker } from "@/components/store/PincodeChecker";
import { QuantityStepper } from "@/components/store/QuantityStepper";
import { useToast } from "@/components/ToastProvider";
import { useCart } from "@/lib/cart-context";
import { formatINR } from "@/lib/format";
import { discountPercent } from "@/lib/pricing";
import { useStoreSettings } from "@/lib/settings-context";
import { useWishlist } from "@/lib/wishlist-context";
import { buildWhatsAppUrl, openExternal, productWhatsAppText } from "@/lib/whatsapp";
import type { PublicProduct } from "@/types";

export function ProductPurchasePanel({ product }: { product: PublicProduct }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { toast } = useToast();
  const wishlist = useWishlist();
  const settings = useStoreSettings();
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [showErrors, setShowErrors] = useState(false);

  const needsSize = product.sizes.length > 0;
  const needsColor = product.colors.length > 0;
  const off = discountPercent(product.sellingPrice, product.mrp);
  const saved = wishlist.hydrated && wishlist.has(product.id);
  const savings = (product.mrp - product.sellingPrice) * quantity;

  const validate = () => {
    if ((needsSize && !size) || (needsColor && !color)) {
      setShowErrors(true);
      toast(`Select ${needsSize && !size ? "a size" : "a color"} first`, "error");
      return false;
    }
    return true;
  };

  const handleAdd = () => {
    if (!validate()) return;
    addItem({ product, size, color, quantity });
    toast("Added to cart");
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
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">{product.category}</p>
          <button
            type="button"
            onClick={() => toast(wishlist.toggle(product.id) ? "Saved to your wishlist" : "Removed from wishlist")}
            aria-pressed={saved}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            className="-mt-1 flex h-10 w-10 items-center justify-center rounded-full border border-ink-900/10 bg-white hover:bg-sand-100"
          >
            <Heart className={`h-5 w-5 ${saved ? "fill-red-500 text-red-500" : ""}`} />
          </button>
        </div>
        <h1 className="mt-1 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">{product.title}</h1>
        {product.rating !== null && (
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-sm font-semibold text-brand-800">
            {product.rating.toFixed(1)} <span className="text-gold-500">★</span>
          </p>
        )}
        <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-3xl font-bold">{formatINR(product.sellingPrice)}</span>
          {product.mrp > product.sellingPrice && (
            <>
              <span className="text-base text-ink-400 line-through">{formatINR(product.mrp)}</span>
              <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">{off}% OFF</span>
            </>
          )}
        </p>
        <p className="mt-1 text-xs text-ink-500">Inclusive of all taxes.</p>
      </div>

      {needsSize && (
        <OptionGroup label="Size" options={product.sizes} value={size} onChange={setSize} soldOut={product.soldOutOptions} error={showErrors && !size} />
      )}
      {needsColor && (
        <OptionGroup label="Color" options={product.colors} value={color} onChange={setColor} soldOut={product.soldOutOptions} error={showErrors && !color} />
      )}

      <div className="flex items-center gap-4">
        <span className="text-sm font-semibold">Quantity</span>
        <QuantityStepper value={quantity} onChange={setQuantity} />
        {savings > 0 && <span className="text-sm font-medium text-brand-700">You save {formatINR(savings)}</span>}
      </div>

      {/* Sticky above the mobile bottom nav, inline on larger screens. */}
      <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-20 border-t border-ink-900/10 bg-white p-3 md:static md:z-auto md:border-0 md:bg-transparent md:p-0">
        {product.inStock ? (
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3">
            <button type="button" onClick={handleAdd} className="btn-outline">
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </button>
            <button type="button" onClick={handleBuyNow} className="btn-primary">
              <Zap className="h-4 w-4" /> {settings.codEnabled ? "Order on COD / UPI" : "Buy with UPI"}
            </button>
          </div>
        ) : (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-800">Currently out of stock</p>
        )}
      </div>

      <button type="button" onClick={handleWhatsApp} className="btn-whatsapp w-full">
        <MessageCircle className="h-5 w-5" /> {product.inStock ? "Order on WhatsApp" : "Ask on WhatsApp"}
      </button>

      <PincodeChecker />

      <div className="border-t border-ink-900/10">
        <Accordion title="Product Highlights" defaultOpen>
          {product.highlights.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5">
              {product.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          ) : (
            <p>{product.description}</p>
          )}
          {product.highlights.length > 0 && product.description && <p className="mt-3">{product.description}</p>}
        </Accordion>
        <Accordion title="Material & Specifications">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            {product.specs.map((s) => (
              <div key={s.label} className="contents">
                <dt className="font-medium text-ink-900">{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
            <dt className="font-medium text-ink-900">Category</dt>
            <dd>{product.category}</dd>
            {needsSize && (
              <>
                <dt className="font-medium text-ink-900">Sizes</dt>
                <dd>{product.sizes.join(", ")}</dd>
              </>
            )}
            {needsColor && (
              <>
                <dt className="font-medium text-ink-900">Colors</dt>
                <dd>{product.colors.join(", ")}</dd>
              </>
            )}
          </dl>
        </Accordion>
        <Accordion title="Return Policy">
          <p>
            Request a return or exchange within 7 days of delivery. Items must be unused with tags and original packaging. Record an
            unboxing video for damage or wrong-item claims so we can resolve it quickly.
          </p>
        </Accordion>
        <Accordion title="Shipping Info">
          <p>
            Orders are dispatched within 1-2 business days and delivered in 3-9 days across India. Delivery is free above{" "}
            {formatINR(settings.freeShippingThreshold)}; otherwise a flat {formatINR(settings.shippingFee)} applies.
            {settings.codEnabled ? " Cash on Delivery is available." : " Payment is by UPI."}
          </p>
        </Accordion>
      </div>
    </div>
  );
}

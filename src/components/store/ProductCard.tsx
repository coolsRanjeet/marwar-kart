"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { QuickAddSheet } from "@/components/store/QuickAddSheet";
import { SafeImage } from "@/components/SafeImage";
import { useToast } from "@/components/ToastProvider";
import { useCart } from "@/lib/cart-context";
import { formatINR } from "@/lib/format";
import { discountPercent } from "@/lib/pricing";
import { useWishlist } from "@/lib/wishlist-context";
import type { PublicProduct } from "@/types";

export function ProductCard({ product }: { product: PublicProduct }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { toast } = useToast();
  const wishlist = useWishlist();
  const [sheet, setSheet] = useState<"cart" | "buy" | null>(null);

  const off = discountPercent(product.sellingPrice, product.mrp);
  const needsOptions = product.sizes.length > 0 || product.colors.length > 0;
  const saved = wishlist.hydrated && wishlist.has(product.id);
  const href = `/products/${product.slug}`;

  const perform = (mode: "cart" | "buy", size: string, color: string) => {
    addItem({ product, size, color, quantity: 1 });
    setSheet(null);
    if (mode === "buy") router.push("/checkout");
    else toast("Added to cart");
  };

  const act = (mode: "cart" | "buy") => {
    if (!product.inStock) return;
    if (needsOptions) setSheet(mode);
    else perform(mode, "", "");
  };

  return (
    <article className="group card overflow-hidden transition hover:shadow-md">
      <div className="relative">
        <Link href={href} className="block" aria-label={product.title}>
          <div className="aspect-[4/5] overflow-hidden bg-sand-100">
            <SafeImage
              src={product.images[0] ?? ""}
              alt={product.title}
              className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${product.inStock ? "" : "opacity-50 grayscale"}`}
            />
          </div>
        </Link>
        {off > 0 && product.inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">{off}% OFF</span>
        )}
        <button
          type="button"
          onClick={() => toast(wishlist.toggle(product.id) ? "Saved to your wishlist" : "Removed from wishlist")}
          aria-pressed={saved}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:bg-white"
        >
          <Heart className={`h-[18px] w-[18px] ${saved ? "fill-red-500 text-red-500" : "text-ink-700"}`} />
        </button>
        {product.rating !== null && (
          <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold shadow-sm">
            {product.rating.toFixed(1)} <span className="text-gold-500">★</span>
          </span>
        )}
        {!product.inStock && (
          <span className="absolute inset-x-0 bottom-0 bg-ink-900/80 py-1 text-center text-xs font-semibold text-white">Out of stock</span>
        )}
      </div>

      <div className="p-3">
        <Link href={href}>
          <h3 className="truncate text-sm font-medium">{product.title}</h3>
        </Link>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="text-base font-bold">{formatINR(product.sellingPrice)}</span>
          {product.mrp > product.sellingPrice && <span className="text-xs text-ink-400 line-through">{formatINR(product.mrp)}</span>}
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => act("cart")}
            className="btn-outline btn-sm min-h-10 px-2"
          >
            Add to Cart
          </button>
          <button type="button" disabled={!product.inStock} onClick={() => act("buy")} className="btn-primary btn-sm min-h-10 px-2">
            Buy Now
          </button>
        </div>
      </div>

      {sheet && (
        <QuickAddSheet
          product={product}
          actionLabel={sheet === "buy" ? "Buy Now" : "Add to Cart"}
          onConfirm={(size, color) => perform(sheet, size, color)}
          onClose={() => setSheet(null)}
        />
      )}
    </article>
  );
}

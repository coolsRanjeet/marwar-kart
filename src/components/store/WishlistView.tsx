"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductGridSkeleton } from "@/components/store/ProductGridSkeleton";
import { useWishlist } from "@/lib/wishlist-context";
import type { PublicProduct } from "@/types";

export function WishlistView({ products }: { products: PublicProduct[] }) {
  const { ids, hydrated } = useWishlist();

  if (!hydrated) {
    return (
      <div className="mt-6">
        <ProductGridSkeleton count={4} />
      </div>
    );
  }

  const saved = products.filter((p) => ids.includes(p.id));
  if (saved.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center gap-3 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand-200 text-ink-500">
          <Heart className="h-7 w-7" />
        </span>
        <p className="font-semibold">Nothing saved yet</p>
        <p className="max-w-xs text-sm text-ink-500">Tap the heart on any product to keep it here for later.</p>
        <Link href="/products" className="btn-primary mt-2">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {saved.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

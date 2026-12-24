"use client";

import { Search, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { SITE } from "@/lib/config";
import { useCart } from "@/lib/cart-context";

export function Header() {
  const { itemCount, hydrated, openCart } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-ink-900/10 bg-sand-50/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2" aria-label={`${SITE.name} home`}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-display text-lg font-bold text-white">
            M
          </span>
          <span className="font-display text-xl font-bold tracking-tight">{SITE.name}</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-ink-600 md:flex" aria-label="Main">
          <Link href="/products" className="hover:text-brand-600">
            All Products
          </Link>
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/products?category=${encodeURIComponent(c)}`} className="hover:text-brand-600">
              {c}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/products" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand-200" aria-label="Search products">
            <Search className="h-5 w-5" />
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand-200"
            aria-label={hydrated ? `Open cart, ${itemCount} items` : "Open cart"}
          >
            <ShoppingBag className="h-5 w-5" />
            {hydrated && itemCount > 0 && (
              <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

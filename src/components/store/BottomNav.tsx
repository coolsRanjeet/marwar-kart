"use client";

import { Heart, Home, ShoppingBag, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";

export function BottomNav() {
  const pathname = usePathname();
  const { itemCount, hydrated, openCart } = useCart();
  const wishlist = useWishlist();

  if (pathname.startsWith("/checkout")) return null;

  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium";
  const active = (href: string) =>
    (href === "/" ? pathname === "/" : pathname.startsWith(href)) ? "text-brand-700" : "text-ink-500";

  const badge = (n: number) =>
    n > 0 ? (
      <span className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
        {n}
      </span>
    ) : null;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-ink-900/10 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Quick navigation"
    >
      <Link href="/" className={`${item} ${active("/")}`}>
        <Home className="h-5 w-5" />
        Home
      </Link>
      <Link href="/products" className={`${item} ${active("/products")}`}>
        <Store className="h-5 w-5" />
        Shop
      </Link>
      <Link href="/wishlist" className={`${item} ${active("/wishlist")}`}>
        <span className="relative">
          <Heart className="h-5 w-5" />
          {wishlist.hydrated && badge(wishlist.ids.length)}
        </span>
        Saved
      </Link>
      <button type="button" onClick={openCart} className={`${item} text-ink-500`}>
        <span className="relative">
          <ShoppingBag className="h-5 w-5" />
          {hydrated && badge(itemCount)}
        </span>
        Cart
      </button>
    </nav>
  );
}

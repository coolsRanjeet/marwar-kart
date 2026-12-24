"use client";

import { Home, MessageCircle, ShoppingBag, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { SITE } from "@/lib/config";

export function BottomNav() {
  const pathname = usePathname();
  const { itemCount, hydrated, openCart } = useCart();

  if (pathname.startsWith("/checkout")) return null;

  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium";
  const active = (href: string) =>
    (href === "/" ? pathname === "/" : pathname.startsWith(href)) ? "text-brand-600" : "text-ink-500";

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
      <a
        href={buildWhatsAppUrl(`Hi ${SITE.name}! I need help with an order.`)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${item} text-ink-500`}
      >
        <MessageCircle className="h-5 w-5" />
        Chat
      </a>
      <button type="button" onClick={openCart} className={`${item} relative text-ink-500`}>
        <span className="relative">
          <ShoppingBag className="h-5 w-5" />
          {hydrated && itemCount > 0 && (
            <span className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
              {itemCount}
            </span>
          )}
        </span>
        Cart
      </button>
    </nav>
  );
}

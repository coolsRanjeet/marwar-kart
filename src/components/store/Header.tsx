"use client";

import { Heart, Search, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useRef, useState, type FocusEvent, type FormEvent } from "react";
import { SafeImage } from "@/components/SafeImage";
import { CATEGORIES, categoryHref } from "@/lib/constants";
import { SITE } from "@/lib/config";
import { useCart } from "@/lib/cart-context";
import { formatINR } from "@/lib/format";
import { useWishlist } from "@/lib/wishlist-context";

export interface SearchEntry {
  slug: string;
  title: string;
  category: string;
  image: string;
  price: number;
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
      {count}
    </span>
  );
}

export function Header({ searchIndex }: { searchIndex: SearchEntry[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const { itemCount, hydrated, openCart } = useCart();
  const wishlist = useWishlist();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 1) return [];
    return searchIndex
      .filter((p) => `${p.title} ${p.category}`.toLowerCase().includes(q))
      .slice(0, 6);
  }, [query, searchIndex]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  const onBlur = (e: FocusEvent<HTMLFormElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-ink-900/10 bg-sand-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
        <Link href="/" className="order-1 flex items-center gap-2" aria-label={`${SITE.name} home`}>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-900 text-base font-bold text-white">M</span>
          <span className="text-lg font-bold tracking-tight">{SITE.name}</span>
        </Link>

        <div className="order-2 ml-auto flex items-center md:order-3 md:ml-0">
          <Link
            href="/wishlist"
            className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand-200"
            aria-label={wishlist.hydrated ? `Saved items, ${wishlist.ids.length}` : "Saved items"}
          >
            <Heart className="h-5 w-5" />
            {wishlist.hydrated && <CountBadge count={wishlist.ids.length} />}
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand-200"
            aria-label={hydrated ? `Open cart, ${itemCount} items` : "Open cart"}
          >
            <ShoppingBag className="h-5 w-5" />
            {hydrated && <CountBadge count={itemCount} />}
          </button>
        </div>

        <form
          ref={formRef}
          onSubmit={submit}
          onBlur={onBlur}
          role="search"
          className="relative order-3 w-full md:order-2 md:w-auto md:flex-1"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            placeholder="Search kurtis, sandals, bags..."
            aria-label="Search products"
            autoComplete="off"
            className="h-11 w-full rounded-full border border-ink-900/10 bg-sand-100 pl-10 pr-4 text-base outline-none transition focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20 md:text-sm"
          />
          {open && suggestions.length > 0 && (
            <ul className="absolute inset-x-0 top-12 z-40 overflow-hidden rounded-2xl border border-ink-900/10 bg-white shadow-xl">
              {suggestions.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/products/${s.slug}`}
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                    }}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-sand-100"
                  >
                    <SafeImage src={s.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{s.title}</span>
                      <span className="block text-xs text-ink-500">{s.category}</span>
                    </span>
                    <span className="text-sm font-semibold">{formatINR(s.price)}</span>
                  </Link>
                </li>
              ))}
              <li>
                <button type="submit" className="w-full border-t border-ink-900/10 px-3 py-2.5 text-left text-sm font-medium text-brand-700 hover:bg-sand-100">
                  See all results for &ldquo;{query.trim()}&rdquo;
                </button>
              </li>
            </ul>
          )}
        </form>
      </div>

      <nav className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-2.5" aria-label="Categories">
        <Link href="/products" className={`chip ${pathname === "/products" ? "chip-active" : ""}`}>
          All
        </Link>
        {CATEGORIES.map((c) => {
          const href = categoryHref(c);
          return (
            <Link key={c} href={href} className={`chip ${pathname === href ? "chip-active" : ""}`}>
              {c}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

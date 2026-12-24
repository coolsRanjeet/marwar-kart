import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { SITE } from "@/lib/config";

export function Footer() {
  return (
    <footer className="mt-12 border-t border-ink-900/10 bg-sand-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-xl font-bold">{SITE.name}</p>
          <p className="mt-2 text-sm text-ink-500">{SITE.tagline}. Quality-checked products, Cash on Delivery and easy returns.</p>
        </div>
        <div>
          <p className="text-sm font-semibold">Shop</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-500">
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link href={`/products?category=${encodeURIComponent(c)}`} className="hover:text-brand-600">
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Policies</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-500">
            <li>7-day easy returns on unused items</li>
            <li>Dispatch within 1-2 business days</li>
            <li>Pan-India delivery in 3-9 days</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-ink-900/10 py-4 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} {SITE.name}. Made in Marwar, delivered across India.
      </p>
    </footer>
  );
}

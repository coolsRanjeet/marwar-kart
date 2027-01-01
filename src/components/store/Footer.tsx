import Link from "next/link";
import { CATEGORIES, categoryHref } from "@/lib/constants";
import { SITE } from "@/lib/config";

const POLICIES = [
  { href: "/policies/shipping", label: "Shipping Policy" },
  { href: "/policies/returns", label: "Return & Refund Policy" },
  { href: "/policies/privacy", label: "Privacy Policy" },
  { href: "/contact", label: "Contact Us" },
];

export function Footer() {
  return (
    <footer className="mt-12 border-t border-ink-900/10 bg-white pb-16 md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold">{SITE.name}</p>
          <p className="mt-2 text-sm text-ink-500">
            {SITE.tagline}. Quality-checked products, Cash on Delivery and easy 7-day returns.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Shop</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-500">
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link href={categoryHref(c)} className="hover:text-brand-700">
                  {c}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/wishlist" className="hover:text-brand-700">
                Saved items
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Help</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-500">
            {POLICIES.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="hover:text-brand-700">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="border-t border-ink-900/10 py-4 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} {SITE.name}. Made in Marwar, delivered across India.
      </p>
    </footer>
  );
}

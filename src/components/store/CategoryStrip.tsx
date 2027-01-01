import { Footprints, Gem, Shirt, UtensilsCrossed, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { categoryHref } from "@/lib/constants";
import type { Category } from "@/types";

const ICONS: Record<Category, LucideIcon> = {
  Footwear: Footprints,
  "Ethnic Wear": Shirt,
  "Home & Kitchen": UtensilsCrossed,
  Accessories: Gem,
};

export function CategoryStrip() {
  const entries = Object.entries(ICONS) as [Category, LucideIcon][];
  return (
    <section className="mx-auto max-w-6xl px-4 py-6" aria-label="Shop by category">
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Shop by Category</h2>
      <ul className="mt-4 grid grid-cols-4 gap-3 sm:gap-5">
        {entries.map(([name, Icon]) => (
          <li key={name}>
            <Link
              href={categoryHref(name)}
              className="flex flex-col items-center gap-2 text-center"
            >
              <span className="flex aspect-square w-full max-w-24 items-center justify-center rounded-2xl border border-ink-900/10 bg-white text-ink-700 transition hover:border-brand-600 hover:bg-brand-50 hover:text-brand-700">
                <Icon className="h-8 w-8" />
              </span>
              <span className="text-xs font-medium leading-4 sm:text-sm">{name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

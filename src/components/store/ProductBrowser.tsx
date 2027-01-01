"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/store/ProductCard";
import { CATEGORIES } from "@/lib/constants";
import type { Category, PublicProduct } from "@/types";

type SortKey = "featured" | "price-asc" | "price-desc" | "newest";

interface Props {
  products: PublicProduct[];
  initialCategory: Category | "All";
  initialQuery: string;
  /** On category pages the product list is already filtered, so the category chips are hidden. */
  hideCategories?: boolean;
}

function toNumber(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function ProductBrowser({ products, initialCategory, initialQuery, hideCategories = false }: Props) {
  const [category, setCategory] = useState<Category | "All">(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>("featured");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = toNumber(minPrice);
    const max = toNumber(maxPrice);

    const filtered = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (q && !`${p.title} ${p.category} ${p.colors.join(" ")}`.toLowerCase().includes(q)) return false;
      if (min !== null && p.sellingPrice < min) return false;
      if (max !== null && p.sellingPrice > max) return false;
      return true;
    });

    const sorted = [...filtered];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case "newest":
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        // Featured: in-stock first, then trending, then catalogue order.
        sorted.sort(
          (a, b) => Number(b.inStock) - Number(a.inStock) || Number(b.isTrending) - Number(a.isTrending),
        );
    }
    return sorted;
  }, [products, category, query, sort, minPrice, maxPrice]);

  const hasFilters = category !== "All" || query !== "" || minPrice !== "" || maxPrice !== "";

  const reset = () => {
    setCategory("All");
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
  };

  return (
    <div className="mt-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search kurtis, sandals, bags..."
          className="field pl-10"
          aria-label="Search products"
        />
      </div>

      {!hideCategories && (
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter by category">
        {(["All", ...CATEGORIES] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`chip ${category === c ? "chip-active" : ""}`}
            aria-pressed={category === c}
          >
            {c}
          </button>
        ))}
      </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className="btn-outline btn-sm"
          aria-expanded={showFilters}
        >
          <SlidersHorizontal className="h-4 w-4" /> Price
        </button>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-ink-500">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="field w-auto py-1.5">
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </label>
      </div>

      {showFilters && (
        <div className="card mt-3 flex items-end gap-3 p-3">
          <label className="flex-1">
            <span className="label">Min price (₹)</span>
            <input type="number" inputMode="numeric" min={0} value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="field" placeholder="0" />
          </label>
          <label className="flex-1">
            <span className="label">Max price (₹)</span>
            <input type="number" inputMode="numeric" min={0} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="field" placeholder="Any" />
          </label>
        </div>
      )}

      <p className="mt-4 text-sm text-ink-500" aria-live="polite">
        {results.length} {results.length === 1 ? "product" : "products"}
      </p>

      {results.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand-200 text-ink-500">
            <Search className="h-7 w-7" />
          </span>
          <p className="font-semibold">{query.trim() ? `No results for “${query.trim()}”` : "No products match your filters"}</p>
          <p className="max-w-xs text-sm text-ink-500">Try a different word, or clear the filters to see everything.</p>
          <button type="button" onClick={reset} className="btn-outline">
            <X className="h-4 w-4" /> Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {results.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {hasFilters && results.length > 0 && (
        <div className="mt-6 text-center">
          <button type="button" onClick={reset} className="text-sm font-medium text-brand-600 underline">
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}

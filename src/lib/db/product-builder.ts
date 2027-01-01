import { calculatePricing } from "@/lib/pricing";
import type { AdminProductInput } from "@/lib/validation";
import type { AdminProduct } from "@/types";

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "product"
  );
}

export function uniqueSlug(title: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const base = slugify(title);
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export function newId(prefix = "p"): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 10)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${rand}`;
}

interface Identity {
  id: string;
  slug: string;
  createdAt: string;
}

/** Turns validated form input into a full AdminProduct, deriving price, MRP and profit. */
export function buildAdminProduct(input: AdminProductInput, identity: Identity): AdminProduct {
  const pricing = calculatePricing({
    meeshoCost: input.meeshoCost,
    marginType: input.marginType,
    marginValue: input.marginValue,
    mrp: input.mrp,
  });

  return {
    id: identity.id,
    slug: identity.slug,
    createdAt: identity.createdAt,
    title: input.title,
    description: input.description,
    category: input.category,
    images: input.images,
    sizes: input.sizes,
    colors: input.colors,
    sourceUrl: input.sourceUrl,
    meeshoCost: input.meeshoCost,
    marginType: input.marginType,
    marginValue: input.marginValue,
    sellingPrice: pricing.sellingPrice,
    profitPerUnit: pricing.profitPerUnit,
    mrp: pricing.mrp,
    mrpIsManual: pricing.mrpIsManual,
    inStock: input.inStock,
    isTrending: input.isTrending,
    rating: input.rating,
    highlights: input.highlights,
    specs: input.specs,
    soldOutOptions: input.soldOutOptions,
    meeshoProductId: input.meeshoProductId,
  };
}

export function productToInput(p: AdminProduct): AdminProductInput {
  return {
    title: p.title,
    description: p.description,
    category: p.category,
    sourceUrl: p.sourceUrl,
    images: [...p.images],
    sizes: [...p.sizes],
    colors: [...p.colors],
    meeshoCost: p.meeshoCost,
    marginType: p.marginType,
    marginValue: p.marginValue,
    mrp: p.mrpIsManual ? p.mrp : null,
    isTrending: p.isTrending,
    inStock: p.inStock,
    rating: p.rating,
    highlights: [...p.highlights],
    specs: p.specs.map((x) => ({ ...x })),
    soldOutOptions: [...p.soldOutOptions],
    meeshoProductId: p.meeshoProductId,
  };
}

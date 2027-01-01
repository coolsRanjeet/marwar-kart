import { buildAdminProduct, newId, productToInput, uniqueSlug } from "@/lib/db/product-builder";
import { parseDescription } from "@/lib/import/description";
import { parseMeeshoUrl, sourceUrlKey } from "@/lib/import/meesho-url";
import type { ScrapedProduct } from "@/lib/import/types";
import { CATEGORIES } from "@/lib/constants";
import { autoMrp, calculatePricing } from "@/lib/pricing";
import type { AdminProduct, Category, StagedProduct, StoreSettings } from "@/types";

const CATEGORY_KEYWORDS: [Category, RegExp][] = [
  ["Footwear", /shoe|sandal|sneaker|heel|loafer|slipper|flip.?flop|footwear|boot|juti|mojari|kolhapuri/i],
  ["Ethnic Wear", /kurt[ai]|saree|sari|lehenga|dupatta|salwar|palazzo|anarkali|ethnic|sherwani|dhoti|blouse|churidar/i],
  ["Home & Kitchen", /kitchen|home|bedsheet|bottle|lunch|tiffin|cookware|curtain|towel|storage|organi[sz]er|cushion|mug|utensil|cloth/i],
  ["Accessories", /bag|watch|wallet|jewel|earring|necklace|bangle|belt|sunglass|accessor|bracelet|ring|scarf|cap/i],
];

export function guessCategory(...texts: (string | null | undefined)[]): Category | null {
  const text = texts.filter(Boolean).join(" ");
  const exact = CATEGORIES.find((c) => text.toLowerCase().includes(c.toLowerCase()));
  if (exact) return exact;
  return CATEGORY_KEYWORDS.find(([, re]) => re.test(text))?.[0] ?? null;
}

/** Deterministic 1.25-1.35 factor so a product keeps the same fake MRP on re-import. */
export function mrpFactor(seed: string): number {
  let h = 5381;
  for (let i = 0; i < seed.length; i += 1) h = ((h << 5) + h + seed.charCodeAt(i)) >>> 0;
  return 1.25 + (h % 11) / 100;
}

export function findDuplicate(
  products: AdminProduct[],
  ref: { meeshoProductId: string | null; sourceUrl: string },
): AdminProduct | null {
  const key = sourceUrlKey(ref.sourceUrl);
  return (
    products.find(
      (p) =>
        (ref.meeshoProductId !== null && p.meeshoProductId === ref.meeshoProductId) ||
        sourceUrlKey(p.sourceUrl) === key,
    ) ?? null
  );
}

/** Applies the store's markup rule, rounding to a price ending in 9, and stores the result as a fixed margin. */
export function priceFromRule(meeshoCost: number, settings: Pick<StoreSettings, "markupType" | "markupValue">, seed: string) {
  const { sellingPrice } = calculatePricing({
    meeshoCost,
    marginType: settings.markupType,
    marginValue: settings.markupValue,
    charm: true,
  });
  return {
    marginType: "fixed" as const,
    marginValue: Math.max(0, sellingPrice - meeshoCost),
    mrp: meeshoCost > 0 ? autoMrp(sellingPrice, mrpFactor(seed)) : null,
  };
}

export function buildStagedDraft(
  scraped: ScrapedProduct,
  settings: StoreSettings,
  existing: AdminProduct[],
  fallbackUrl?: string,
): StagedProduct {
  const warnings: string[] = [];
  const rawUrl = scraped.sourceUrl ?? fallbackUrl ?? "";
  const parsed = rawUrl ? parseMeeshoUrl(rawUrl) : null;
  let sourceUrl = parsed?.sourceUrl ?? rawUrl;
  if (!/^https?:\/\//i.test(sourceUrl)) {
    sourceUrl = `https://www.meesho.com/search?q=${encodeURIComponent(scraped.title.slice(0, 60))}`;
    warnings.push("No Meesho URL in the data. Replace the source link before ordering from it.");
  }
  const meeshoProductId = scraped.meeshoProductId ?? parsed?.meeshoProductId ?? null;

  const parsedDesc = parseDescription(scraped.description);
  const category = guessCategory(scraped.category, scraped.title, parsedDesc.description);
  if (!category) warnings.push("Category not recognised. Pick one before publishing.");

  const cost = scraped.supplierPrice ?? 0;
  if (cost < 1) warnings.push("Supplier price not found. Enter it before publishing.");
  if (scraped.images.length === 0) warnings.push("No images found.");

  const sizes = scraped.sizes.length > 0 ? scraped.sizes : parsedDesc.sizes;
  const colors = scraped.colors.length > 0 ? scraped.colors : parsedDesc.colors;
  const pricing = priceFromRule(cost, settings, meeshoProductId ?? scraped.title);
  const duplicate = findDuplicate(existing, { meeshoProductId, sourceUrl });

  return {
    stagingId: newId("stg"),
    sourceUrl,
    meeshoProductId,
    title: scraped.title.slice(0, 120),
    description: parsedDesc.description || scraped.title,
    highlights: parsedDesc.highlights,
    specs: parsedDesc.specs,
    category: category ?? "Accessories",
    images: scraped.images,
    sizes,
    colors,
    meeshoCost: cost,
    ...pricing,
    rating: scraped.rating,
    inStock: scraped.inStock,
    duplicateOfId: duplicate?.id ?? null,
    warnings,
  };
}

export interface ImportOutcome {
  /** Products to write (new or changed). */
  toUpsert: AdminProduct[];
  created: number;
  updated: number;
}

/**
 * Merges staged drafts into the catalogue. A draft matching an existing product (by Meesho id
 * or source URL) updates its price, stock and rating only; it never creates a duplicate.
 */
export function applyImport(existing: AdminProduct[], drafts: StagedProduct[], now = new Date()): ImportOutcome {
  const working = [...existing];
  const changed = new Map<string, AdminProduct>();
  let created = 0;
  let updated = 0;

  for (const d of drafts) {
    const dup = findDuplicate(working, d);
    if (dup) {
      const next = buildAdminProduct(
        {
          ...productToInput(dup),
          meeshoCost: d.meeshoCost,
          marginType: d.marginType,
          marginValue: d.marginValue,
          mrp: d.mrp,
          inStock: d.inStock,
          rating: d.rating ?? dup.rating,
          meeshoProductId: dup.meeshoProductId ?? d.meeshoProductId,
        },
        { id: dup.id, slug: dup.slug, createdAt: dup.createdAt },
      );
      working[working.indexOf(dup)] = next;
      changed.set(next.id, next);
      updated += 1;
    } else {
      const product = buildAdminProduct(
        {
          title: d.title,
          description: d.description,
          category: d.category,
          sourceUrl: d.sourceUrl,
          images: d.images,
          sizes: d.sizes,
          colors: d.colors,
          meeshoCost: d.meeshoCost,
          marginType: d.marginType,
          marginValue: d.marginValue,
          mrp: d.mrp,
          isTrending: false,
          inStock: d.inStock,
          rating: d.rating,
          highlights: d.highlights,
          specs: d.specs,
          soldOutOptions: [],
          meeshoProductId: d.meeshoProductId,
        },
        {
          id: newId(),
          slug: uniqueSlug(d.title, working.map((p) => p.slug)),
          createdAt: now.toISOString(),
        },
      );
      working.push(product);
      changed.set(product.id, product);
      created += 1;
    }
  }
  return { toUpsert: [...changed.values()], created, updated };
}

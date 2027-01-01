import { normalizeScrapedItem } from "@/lib/import/normalize";
import type { ScrapedProduct } from "@/lib/import/types";

type Bag = Record<string, unknown>;

const isBag = (v: unknown): v is Bag => typeof v === "object" && v !== null && !Array.isArray(v);

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function jsonLdProducts(html: string): Bag[] {
  const found: Bag[] = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const data = safeJson(m[1]);
    const stack: unknown[] = [data];
    while (stack.length) {
      const node = stack.pop();
      if (Array.isArray(node)) stack.push(...node);
      else if (isBag(node)) {
        const type = node["@type"];
        const isProduct = type === "Product" || (Array.isArray(type) && type.includes("Product"));
        if (isProduct) found.push(node);
        if (node["@graph"]) stack.push(node["@graph"]);
      }
    }
  }
  return found;
}

/** Flattens JSON-LD's nested offers/aggregateRating into the flat keys normalizeScrapedItem understands. */
function flattenLd(node: Bag): Bag {
  const offers = Array.isArray(node.offers) ? node.offers[0] : node.offers;
  const offer = isBag(offers) ? offers : {};
  return {
    title: node.name,
    description: node.description,
    images: node.image,
    sku: node.sku,
    price: offer.price ?? offer.lowPrice,
    availability: offer.availability,
    rating: isBag(node.aggregateRating) ? node.aggregateRating.ratingValue : undefined,
    category: node.category,
  };
}

/** Walks page JSON (e.g. __NEXT_DATA__) for the object that looks most like a product. */
function findProductNode(root: unknown): Bag | null {
  let best: { node: Bag; score: number } | null = null;
  const stack: unknown[] = [root];
  let visited = 0;
  while (stack.length && visited < 60_000) {
    visited += 1;
    const node = stack.pop();
    if (Array.isArray(node)) {
      for (const item of node) stack.push(item);
    } else if (isBag(node)) {
      const keys = new Set(Object.keys(node).map((k) => k.toLowerCase().replace(/[^a-z0-9]/g, "")));
      const has = (...names: string[]) => names.some((n) => keys.has(n));
      let score = 0;
      if (has("name", "title", "productname")) score += 2;
      if (has("minproductprice", "mincatalogprice", "discountedprice", "sellingprice", "price")) score += 2;
      if (has("images", "productimages", "image", "imageurls")) score += 2;
      if (has("description", "details")) score += 1;
      if (has("sizes", "variants")) score += 1;
      if (score >= 4 && (!best || score > best.score)) best = { node, score };
      for (const value of Object.values(node)) {
        if (typeof value === "object" && value !== null) stack.push(value);
      }
    }
  }
  return best?.node ?? null;
}

function metaContent(html: string, property: string): string {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${property}["']`,
    "i",
  );
  const m = re.exec(html);
  return (m?.[1] ?? m?.[2] ?? "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
}

function merge(parts: (ScrapedProduct | null)[]): ScrapedProduct | null {
  const list = parts.filter((p): p is ScrapedProduct => p !== null);
  if (list.length === 0) return null;
  const first = <T,>(get: (p: ScrapedProduct) => T | null | undefined, empty: (v: T) => boolean = () => false) => {
    for (const p of list) {
      const v = get(p);
      if (v !== null && v !== undefined && !empty(v)) return v;
    }
    return null;
  };
  return {
    title: list[0].title,
    supplierPrice: first((p) => p.supplierPrice),
    images: first((p) => p.images, (v) => v.length === 0) ?? [],
    category: first((p) => p.category),
    description: first((p) => p.description, (v) => v === "") ?? "",
    rating: first((p) => p.rating),
    sizes: first((p) => p.sizes, (v) => v.length === 0) ?? [],
    colors: first((p) => p.colors, (v) => v.length === 0) ?? [],
    sourceUrl: first((p) => p.sourceUrl),
    meeshoProductId: first((p) => p.meeshoProductId),
    inStock: list.every((p) => p.inStock),
  };
}

/**
 * Best-effort extraction from a Meesho product page's HTML. Tries structured data first
 * (JSON-LD, then the embedded Next.js JSON), then OpenGraph tags. Returns null if no title is found.
 */
export function parseProductPage(html: string): ScrapedProduct | null {
  const ld = jsonLdProducts(html).map((n) => normalizeScrapedItem(flattenLd(n)))[0] ?? null;

  let fromNext: ScrapedProduct | null = null;
  const nextMatch = /<script[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i.exec(html);
  if (nextMatch) {
    const node = findProductNode(safeJson(nextMatch[1]));
    if (node) fromNext = normalizeScrapedItem(node);
  }

  const ogTitle = metaContent(html, "og:title");
  let fromOg: ScrapedProduct | null = null;
  if (ogTitle) {
    const priceMatch = html.match(/₹\s?([\d,]{2,7})/) ?? html.match(/"price"\s*:\s*"?(\d{2,7})/);
    fromOg = normalizeScrapedItem({
      title: ogTitle.replace(/\s*[|-]\s*Meesho.*$/i, ""),
      description: metaContent(html, "og:description"),
      images: metaContent(html, "og:image"),
      price: priceMatch?.[1],
    });
  }

  return merge([ld, fromNext, fromOg]);
}

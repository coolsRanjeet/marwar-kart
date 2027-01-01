import { parseMeeshoUrl } from "@/lib/import/meesho-url";
import type { ScrapedProduct } from "@/lib/import/types";

type Bag = Record<string, unknown>;

const norm = (k: string) => k.toLowerCase().replace(/[^a-z0-9]/g, "");

function isBag(v: unknown): v is Bag {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Case/punctuation-insensitive key lookup: "Product Title" matches "product_title". */
function pick(bag: Bag, aliases: string[]): unknown {
  const lookup = new Map<string, unknown>();
  for (const [k, v] of Object.entries(bag)) lookup.set(norm(k), v);
  for (const alias of aliases) {
    const v = lookup.get(alias);
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
}

export function parsePrice(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? Math.round(v) : null;
  if (typeof v === "string") {
    const m = v.replace(/,/g, "").match(/\d+(\.\d+)?/);
    if (m) {
      const n = Math.round(Number(m[0]));
      return n > 0 ? n : null;
    }
  }
  if (isBag(v)) return parsePrice(pick(v, ["value", "amount", "price", "lowprice"]));
  return null;
}

function asString(v: unknown): string {
  if (typeof v === "string") return v.trim();
  if (typeof v === "number") return String(v);
  return "";
}

function toUrl(v: string): string | null {
  const s = v.trim().replace(/^\/\//, "https://");
  return /^https?:\/\//i.test(s) ? s : null;
}

function imageList(v: unknown): string[] {
  const out: string[] = [];
  const push = (x: unknown) => {
    if (typeof x === "string") {
      for (const part of x.split(/[|\n;]+|,\s*(?=(?:https?:)?\/\/)/)) {
        const url = toUrl(part);
        if (url) out.push(url);
      }
    } else if (Array.isArray(x)) {
      x.forEach(push);
    } else if (isBag(x)) {
      push(pick(x, ["url", "src", "original", "image", "imageurl", "large"]));
    }
  };
  push(v);
  return [...new Set(out)].slice(0, 8);
}

function stringList(v: unknown): string[] {
  const out: string[] = [];
  const push = (x: unknown) => {
    if (typeof x === "string") out.push(...x.split(/[,/|]/).map((s) => s.trim()));
    else if (typeof x === "number") out.push(String(x));
    else if (Array.isArray(x)) x.forEach(push);
    else if (isBag(x)) push(pick(x, ["name", "size", "label", "value", "color", "colour"]));
  };
  push(v);
  return [...new Set(out.filter(Boolean))].slice(0, 20);
}

function ratingValue(v: unknown): number | null {
  if (isBag(v)) return ratingValue(pick(v, ["ratingvalue", "average", "avg", "score", "rating", "value"]));
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.trim()) : NaN;
  return Number.isFinite(n) && n > 0 && n <= 5 ? Math.round(n * 10) / 10 : null;
}

function categoryText(v: unknown): string | null {
  if (Array.isArray(v)) {
    const parts = v.map((x) => (isBag(x) ? asString(pick(x, ["name", "title"])) : asString(x))).filter(Boolean);
    return parts.length ? parts.join(" > ") : null;
  }
  if (isBag(v)) return asString(pick(v, ["name", "title"])) || null;
  return asString(v) || null;
}

function availability(bag: Bag): boolean {
  const inStock = pick(bag, ["instock", "isinstock", "available", "isavailable"]);
  if (typeof inStock === "boolean") return inStock;
  if (typeof inStock === "string") return !/^(false|no|0|out)/i.test(inStock.trim());
  const out = pick(bag, ["outofstock", "soldout", "isoutofstock"]);
  if (typeof out === "boolean") return !out;
  const av = pick(bag, ["availability"]);
  if (typeof av === "string") return !/out\s*of\s*stock|soldout|discontinued/i.test(av);
  return true;
}

/** Maps one loosely-shaped record (scraper output, JSON/CSV row, page JSON) to a ScrapedProduct. */
export function normalizeScrapedItem(input: unknown): ScrapedProduct | null {
  if (!isBag(input)) return null;

  const title = asString(pick(input, ["title", "name", "productname", "producttitle"]));
  if (title.length < 2) return null;

  const rawUrl = asString(pick(input, ["sourceurl", "url", "link", "producturl", "href", "meeshourl"]));
  const parsedUrl = rawUrl ? parseMeeshoUrl(rawUrl) : null;
  const rawId = asString(pick(input, ["meeshoproductid", "productid", "id", "sku"]));

  return {
    title: title.slice(0, 200),
    supplierPrice: parsePrice(
      pick(input, [
        "supplierprice",
        "meeshocost",
        "cost",
        "minproductprice",
        "mincatalogprice",
        "discountedprice",
        "sellingprice",
        "price",
        "lowprice",
        "offerprice",
      ]),
    ),
    images: imageList(pick(input, ["images", "imageurls", "productimages", "photos", "pictures", "image", "imageurl"])),
    category: categoryText(pick(input, ["category", "productcategory", "categoryname", "categories", "breadcrumb"])),
    description: asString(pick(input, ["description", "details", "productdetails", "about"])),
    rating: ratingValue(pick(input, ["rating", "ratingvalue", "averagerating", "avgrating", "aggregaterating"])),
    sizes: stringList(pick(input, ["sizes", "size", "availablesizes", "sizelist", "variants"])),
    colors: stringList(pick(input, ["colors", "colours", "color", "colour"])),
    sourceUrl: parsedUrl?.sourceUrl ?? (rawUrl || null),
    meeshoProductId: /^[A-Za-z0-9_-]{2,40}$/.test(rawId) ? rawId : (parsedUrl?.meeshoProductId ?? null),
    inStock: availability(input),
  };
}

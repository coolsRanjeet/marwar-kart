import "server-only";

import { toPublicProduct } from "@/lib/db/mappers";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { getStore } from "@/lib/server/store";
import type { PublicProduct, StoreSettings } from "@/types";

/** Public pages may be served from a 60 s cache when Supabase is the source. */
const REVALIDATE_SECONDS = 60;

/**
 * Customer catalogue (server-only). Products leave this module only as PublicProduct,
 * so supplier data can't reach a page by accident.
 */
export async function getPublicProducts(): Promise<PublicProduct[]> {
  const products = await getStore().listProducts({ revalidate: REVALIDATE_SECONDS });
  return products.map(toPublicProduct);
}

export async function getPublicProductBySlug(slug: string): Promise<PublicProduct | null> {
  const all = await getPublicProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getTrendingProducts(limit = 8): Promise<PublicProduct[]> {
  const all = await getPublicProducts();
  const trending = all.filter((p) => p.isTrending && p.inStock);
  return (trending.length >= 4 ? trending : all.filter((p) => p.inStock)).slice(0, limit);
}

export async function getRelatedProducts(product: PublicProduct, limit = 4): Promise<PublicProduct[]> {
  const all = await getPublicProducts();
  return all.filter((p) => p.category === product.category && p.id !== product.id).slice(0, limit);
}

/** Store rules shown to customers. Falls back to defaults if the database is unreachable. */
export async function getStoreSettings(): Promise<StoreSettings> {
  try {
    return await getStore().getSettings({ revalidate: REVALIDATE_SECONDS });
  } catch (error) {
    console.error("[settings] falling back to defaults:", error instanceof Error ? error.message : "unknown");
    return { ...DEFAULT_SETTINGS };
  }
}

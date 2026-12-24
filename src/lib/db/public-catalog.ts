import "server-only";

import { toPublicProduct } from "@/lib/db/mappers";
import { getSeedAdminProducts } from "@/lib/db/seed";
import type { PublicProduct } from "@/types";

/**
 * Customer catalogue (server-only). Swap the data source here for Supabase later;
 * every page reads products through these functions.
 */
export async function getPublicProducts(): Promise<PublicProduct[]> {
  return getSeedAdminProducts().map(toPublicProduct);
}

export async function getPublicProductBySlug(slug: string): Promise<PublicProduct | null> {
  const all = await getPublicProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getTrendingProducts(limit = 8): Promise<PublicProduct[]> {
  const all = await getPublicProducts();
  return all.filter((p) => p.isTrending && p.inStock).slice(0, limit);
}

export async function getRelatedProducts(product: PublicProduct, limit = 4): Promise<PublicProduct[]> {
  const all = await getPublicProducts();
  return all.filter((p) => p.category === product.category && p.id !== product.id).slice(0, limit);
}

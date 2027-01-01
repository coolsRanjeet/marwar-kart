import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import { CATEGORIES, categoryHref } from "@/lib/constants";
import { getPublicProducts } from "@/lib/db/public-catalog";
import { POLICIES } from "@/lib/policies";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const products = await getPublicProducts().catch(() => []);
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/products`, changeFrequency: "daily", priority: 0.9 },
    ...CATEGORIES.map((c) => ({ url: `${base}${categoryHref(c)}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({
      url: `${base}/products/${p.slug}`,
      lastModified: new Date(p.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...Object.keys(POLICIES).map((slug) => ({ url: `${base}/policies/${slug}`, priority: 0.3 })),
    { url: `${base}/contact`, priority: 0.3 },
  ];
}

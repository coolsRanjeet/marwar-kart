import type { AdminProduct, PublicProduct } from "@/types";

/**
 * The single place where private fields are dropped. Fields are picked explicitly
 * (never spread) so a new private field added to AdminProduct can't leak by accident.
 */
export function toPublicProduct(p: AdminProduct): PublicProduct {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    category: p.category,
    images: [...p.images],
    sizes: [...p.sizes],
    colors: [...p.colors],
    sellingPrice: p.sellingPrice,
    mrp: p.mrp,
    inStock: p.inStock,
    isTrending: p.isTrending,
    rating: p.rating,
    highlights: [...p.highlights],
    specs: p.specs.map((x) => ({ label: x.label, value: x.value })),
    soldOutOptions: [...p.soldOutOptions],
    createdAt: p.createdAt,
  };
}

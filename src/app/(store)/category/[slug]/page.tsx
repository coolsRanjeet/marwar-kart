import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductBrowser } from "@/components/store/ProductBrowser";
import { CATEGORIES, CATEGORY_SLUGS, categoryFromSlug, categoryHref } from "@/lib/constants";
import { getPublicProducts } from "@/lib/db/public-catalog";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: CATEGORY_SLUGS[c] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) return { title: "Category not found" };
  const description = `Shop ${category} at Marwar Kart. Cash on Delivery, free delivery above the threshold and easy 7-day returns.`;
  return {
    title: `${category}`,
    description,
    alternates: { canonical: categoryHref(category) },
    openGraph: { title: `${category} | Marwar Kart`, description, url: categoryHref(category) },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) notFound();

  const products = (await getPublicProducts()).filter((p) => p.category === category);
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{category}</h1>
      <ProductBrowser key={category} products={products} initialCategory={category} initialQuery="" hideCategories />
    </div>
  );
}

import type { Metadata } from "next";
import { ProductBrowser } from "@/components/store/ProductBrowser";
import { CATEGORIES } from "@/lib/constants";
import { getPublicProducts } from "@/lib/db/public-catalog";
import type { Category } from "@/types";

export const metadata: Metadata = {
  title: "Shop All Products",
  description: "Browse footwear, ethnic wear, home & kitchen and accessories with Cash on Delivery.",
};

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ProductsPage({ searchParams }: Props) {
  const { category, q } = await searchParams;
  const products = await getPublicProducts();
  const initialCategory = CATEGORIES.find((c) => c === category) as Category | undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="font-display text-3xl font-bold">{initialCategory ?? "All Products"}</h1>
      <ProductBrowser key={`${initialCategory ?? "All"}|${q ?? ""}`} products={products} initialCategory={initialCategory ?? "All"} initialQuery={q?.slice(0, 80) ?? ""} />
    </div>
  );
}

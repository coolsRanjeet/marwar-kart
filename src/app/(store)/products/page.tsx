import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProductBrowser } from "@/components/store/ProductBrowser";
import { categoryHref, CATEGORIES } from "@/lib/constants";
import { getPublicProducts } from "@/lib/db/public-catalog";

export const metadata: Metadata = {
  title: "Shop All Products",
  description: "Browse footwear, ethnic wear, home & kitchen and accessories with Cash on Delivery and 7-day returns.",
  alternates: { canonical: "/products" },
  openGraph: { title: "Shop All Products | Marwar Kart", url: "/products" },
};

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ProductsPage({ searchParams }: Props) {
  const { category, q } = await searchParams;

  // Old query-string category links now live at /category/<slug>.
  const legacy = CATEGORIES.find((c) => c === category);
  if (legacy) redirect(categoryHref(legacy));

  const products = await getPublicProducts();
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{q ? `Results for “${q.slice(0, 60)}”` : "All Products"}</h1>
      <ProductBrowser key={q ?? ""} products={products} initialCategory="All" initialQuery={q?.slice(0, 80) ?? ""} />
    </div>
  );
}

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CategoryStrip } from "@/components/store/CategoryStrip";
import { Hero } from "@/components/store/Hero";
import { ProductCard } from "@/components/store/ProductCard";
import { TrustStrip } from "@/components/store/TrustStrip";
import { getTrendingProducts } from "@/lib/db/public-catalog";

export default async function HomePage() {
  const trending = await getTrendingProducts(8);

  return (
    <>
      <Hero />
      <CategoryStrip />
      <section className="mx-auto max-w-6xl px-4 pb-10" aria-label="Trending products">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl font-bold">Trending &amp; Best Sellers</h2>
          <Link href="/products" className="flex items-center gap-1 text-sm font-semibold text-brand-600">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {trending.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
      <TrustStrip />
    </>
  );
}

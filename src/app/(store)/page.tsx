import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CategoryStrip } from "@/components/store/CategoryStrip";
import { Hero } from "@/components/store/Hero";
import { ProductCard } from "@/components/store/ProductCard";
import { TrustStrip } from "@/components/store/TrustStrip";
import { SITE } from "@/lib/config";
import { getStoreSettings, getTrendingProducts } from "@/lib/db/public-catalog";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} | Footwear, Ethnic Wear, Home & Accessories with COD` },
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: { title: `${SITE.name} | ${SITE.tagline}`, description: SITE.description, url: "/" },
};

export default async function HomePage() {
  const [trending, settings] = await Promise.all([getTrendingProducts(8), getStoreSettings()]);

  return (
    <>
      <Hero />
      <div className="mt-4">
        <TrustStrip codEnabled={settings.codEnabled} freeShippingThreshold={settings.freeShippingThreshold} />
      </div>
      <CategoryStrip />
      <section className="mx-auto max-w-6xl px-4 pb-10" aria-label="Trending products">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Trending &amp; Best Sellers</h2>
          <Link href="/products" className="flex items-center gap-1 text-sm font-semibold text-brand-700">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {trending.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-ink-900/20 p-8 text-center text-ink-500">
            New products are on the way. Check back soon.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {trending.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

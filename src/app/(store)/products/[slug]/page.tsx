import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductGallery } from "@/components/store/ProductGallery";
import { ProductPurchasePanel } from "@/components/store/ProductPurchasePanel";
import { TrustStrip } from "@/components/store/TrustStrip";
import { getPublicProductBySlug, getPublicProducts, getRelatedProducts } from "@/lib/db/public-catalog";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await getPublicProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return { title: product.title, description: product.description.slice(0, 160) };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-4 md:pb-8">
        <nav className="mb-4 text-xs text-ink-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand-600">
            Home
          </Link>{" "}
          /{" "}
          <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-brand-600">
            {product.category}
          </Link>
        </nav>
        <div className="grid gap-6 md:grid-cols-2 md:gap-10">
          <ProductGallery images={product.images} title={product.title} />
          <ProductPurchasePanel product={product} />
        </div>

        {related.length > 0 && (
          <section className="mt-12" aria-label="You may also like">
            <h2 className="font-display text-2xl font-bold">You may also like</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
      <TrustStrip />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductGallery } from "@/components/store/ProductGallery";
import { ProductPurchasePanel } from "@/components/store/ProductPurchasePanel";
import { SITE, siteUrl } from "@/lib/config";
import { categoryHref } from "@/lib/constants";
import { getPublicProductBySlug, getPublicProducts, getRelatedProducts } from "@/lib/db/public-catalog";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  // Without a reachable database at build time, pages are generated on first request instead.
  const products = await getPublicProducts().catch(() => []);
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const description = product.description.slice(0, 160);
  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.title} | ${SITE.name}`,
      description,
      url: `/products/${product.slug}`,
      images: product.images.slice(0, 1).map((url) => ({ url, alt: product.title })),
    },
    twitter: { card: "summary_large_image", title: product.title, description },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((i) => (i.startsWith("http") ? i : `${base}${i}`)),
    category: product.category,
    offers: {
      "@type": "Offer",
      url: `${base}/products/${product.slug}`,
      priceCurrency: "INR",
      price: product.sellingPrice,
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-4 md:pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="mb-4 text-xs text-ink-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-700">
          Home
        </Link>{" "}
        /{" "}
        <Link href={categoryHref(product.category)} className="hover:text-brand-700">
          {product.category}
        </Link>
      </nav>
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <ProductGallery images={product.images} title={product.title} />
        <ProductPurchasePanel product={product} />
      </div>

      {related.length > 0 && (
        <section className="mt-12" aria-label="You may also like">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">You may also like</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

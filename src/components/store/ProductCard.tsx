import Link from "next/link";
import { SafeImage } from "@/components/SafeImage";
import { formatINR } from "@/lib/format";
import { discountPercent } from "@/lib/pricing";
import type { PublicProduct } from "@/types";

export function ProductCard({ product }: { product: PublicProduct }) {
  const off = discountPercent(product.sellingPrice, product.mrp);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group card block overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-sand-100">
        <SafeImage
          src={product.images[0] ?? ""}
          alt={product.title}
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${product.inStock ? "" : "opacity-50 grayscale"}`}
        />
        {product.isTrending && product.inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-gold-500 px-2 py-0.5 text-[11px] font-bold text-ink-900">
            Trending
          </span>
        )}
        {off > 0 && product.inStock && (
          <span className="absolute right-2 top-2 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">
            {off}% OFF
          </span>
        )}
        {!product.inStock && (
          <span className="absolute inset-x-0 bottom-0 bg-ink-900/80 py-1 text-center text-xs font-semibold text-white">
            Out of stock
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-ink-400">{product.category}</p>
        <h3 className="mt-0.5 line-clamp-2 min-h-10 text-sm font-medium leading-5">{product.title}</h3>
        <p className="mt-1.5 flex items-baseline gap-2">
          <span className="text-base font-bold">{formatINR(product.sellingPrice)}</span>
          {product.mrp > product.sellingPrice && (
            <span className="text-xs text-ink-400 line-through">{formatINR(product.mrp)}</span>
          )}
        </p>
      </div>
    </Link>
  );
}

import type { Metadata } from "next";
import { WishlistView } from "@/components/store/WishlistView";
import { getPublicProducts } from "@/lib/db/public-catalog";

export const metadata: Metadata = { title: "Saved items", robots: { index: false } };

export default async function WishlistPage() {
  const products = await getPublicProducts();
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Saved items</h1>
      <WishlistView products={products} />
    </div>
  );
}

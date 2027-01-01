import type { ReactNode } from "react";
import { BottomNav } from "@/components/store/BottomNav";
import { CartDrawer } from "@/components/store/CartDrawer";
import { Footer } from "@/components/store/Footer";
import { Header, type SearchEntry } from "@/components/store/Header";
import { WhatsAppFab } from "@/components/store/WhatsAppFab";
import { getPublicProducts, getStoreSettings } from "@/lib/db/public-catalog";
import { StoreSettingsProvider } from "@/lib/settings-context";
import { WishlistProvider } from "@/lib/wishlist-context";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const [products, settings] = await Promise.all([getPublicProducts(), getStoreSettings()]);
  const searchIndex: SearchEntry[] = products.slice(0, 300).map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
    image: p.images[0] ?? "",
    price: p.sellingPrice,
  }));

  return (
    <StoreSettingsProvider settings={settings}>
      <WishlistProvider>
        <Header searchIndex={searchIndex} />
        <main className="min-h-[70vh] pb-24 md:pb-0">{children}</main>
        <Footer />
        <BottomNav />
        <WhatsAppFab />
        <CartDrawer />
      </WishlistProvider>
    </StoreSettingsProvider>
  );
}

import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/store/AnnouncementBar";
import { BottomNav } from "@/components/store/BottomNav";
import { CartDrawer } from "@/components/store/CartDrawer";
import { Footer } from "@/components/store/Footer";
import { Header } from "@/components/store/Header";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-[70vh] pb-24 md:pb-0">{children}</main>
      <Footer />
      <BottomNav />
      <CartDrawer />
    </>
  );
}

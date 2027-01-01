"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/** Small floating help button. Sits above the mobile nav, and above the sticky buy bar on product pages. */
export function WhatsAppFab() {
  const pathname = usePathname();
  if (pathname.startsWith("/checkout") || pathname.startsWith("/order-success")) return null;

  const onProduct = pathname.startsWith("/products/");
  return (
    <a
      href={buildWhatsAppUrl(`Hi ${SITE.name}! I need some help.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`fixed right-3 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-[#128c4a] text-white shadow-lg transition hover:scale-105 md:bottom-6 md:right-5 ${
        onProduct ? "bottom-36" : "bottom-20"
      }`}
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}

import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { SITE } from "@/lib/config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Reach Marwar Kart on WhatsApp for order help, returns and product questions.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact Us | Marwar Kart", url: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Contact us</h1>
      <p className="mt-3 leading-7 text-ink-600">
        The fastest way to reach us is WhatsApp. Share your order ID and we usually reply within a few hours, every day from 10 am to 8 pm.
      </p>
      <a
        href={buildWhatsAppUrl(`Hi ${SITE.name}! I need help with my order.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-whatsapp mt-6"
      >
        <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
      </a>
      <ul className="mt-8 space-y-2 text-sm text-ink-600">
        <li>Order status and tracking: send your order ID.</li>
        <li>Returns and exchanges: send your order ID and an unboxing video.</li>
        <li>Product questions: send the product link.</li>
      </ul>
    </div>
  );
}

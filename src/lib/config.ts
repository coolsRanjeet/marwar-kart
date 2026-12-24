/**
 * Public, customer-safe site configuration.
 * NEXT_PUBLIC_* variables are inlined at build time, so they must be referenced literally.
 */
export const SITE = {
  name: "Marwar Kart",
  tagline: "Curated finds, delivered across India",
  description:
    "Marwar Kart: curated footwear, ethnic wear, home & kitchen and accessories. Cash on Delivery, easy 7-day returns, pan-India delivery.",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  upiId: process.env.NEXT_PUBLIC_UPI_ID ?? "",
  upiPayeeName: "Marwar Kart",
} as const;

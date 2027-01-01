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

/** Absolute site origin for metadata, sitemap and Open Graph URLs. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const netlify = process.env.URL?.trim();
  if (netlify) return netlify.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ?? process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

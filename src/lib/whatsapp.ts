import { SITE } from "@/lib/config";
import { formatINR } from "@/lib/format";

export function buildWhatsAppUrl(text: string, number: string = SITE.whatsappNumber): string {
  let digits = number.replace(/\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function productWhatsAppText(args: {
  title: string;
  slug: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  origin: string;
}): string {
  const lines = [
    `Hi ${SITE.name}! I want to order:`,
    `*${args.title}*`,
    args.size ? `Size: ${args.size}` : "",
    args.color ? `Color: ${args.color}` : "",
    `Quantity: ${args.quantity}`,
    `Price: ${formatINR(args.price)} each`,
    `${args.origin}/products/${args.slug}`,
  ];
  return lines.filter(Boolean).join("\n");
}

export function orderWhatsAppText(args: { orderId: string; total: number; paymentMode: string }): string {
  return [
    `Hi ${SITE.name}! Regarding my order *${args.orderId}*`,
    `Total: ${formatINR(args.total)} (${args.paymentMode})`,
  ].join("\n");
}

export function openExternal(url: string): void {
  window.open(url, "_blank", "noopener,noreferrer");
}

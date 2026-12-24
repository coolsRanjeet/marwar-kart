import "server-only";

import { randomInt } from "node:crypto";
import { getSeedAdminProducts } from "@/lib/db/seed";
import { hasOrder, saveOrder } from "@/lib/server/order-store";
import { sendTelegramAlert } from "@/lib/server/telegram";
import { computeShippingFee } from "@/lib/shipping";
import type { OrderRequest } from "@/lib/validation";
import type { AdminOrder, AdminOrderItem, PublicOrder } from "@/types";

export class OrderError extends Error {}

const EPOCH = Date.UTC(2025, 0, 1);

/** e.g. MK-1F4Z8K3A: seconds since 2025-01-01 in base 36 plus 2 random chars. Unique without a database. */
function generateOrderId(): string {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const seconds = Math.floor((Date.now() - EPOCH) / 1000).toString(36).toUpperCase();
    const suffix = randomInt(0, 1296).toString(36).toUpperCase().padStart(2, "0");
    const id = `MK-${seconds}${suffix}`;
    if (!hasOrder(id)) return id;
  }
  throw new OrderError("Could not generate an order ID. Please try again.");
}

export function toPublicOrder(order: AdminOrder): PublicOrder {
  return {
    id: order.id,
    createdAt: order.createdAt,
    paymentMode: order.paymentMode,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    shipping: order.shipping,
    items: order.items.map((i) => ({
      productId: i.productId,
      title: i.title,
      image: i.image,
      size: i.size,
      color: i.color,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
    })),
  };
}

/**
 * Builds an order from product IDs only. Prices, availability and supplier data always
 * come from the server catalogue; nothing price-related is trusted from the browser.
 */
export async function placeOrder(
  request: OrderRequest,
): Promise<{ order: AdminOrder; notified: boolean }> {
  const catalogue = new Map(getSeedAdminProducts().map((p) => [p.id, p]));

  const items: AdminOrderItem[] = request.items.map((line) => {
    const product = catalogue.get(line.productId);
    if (!product) throw new OrderError("One of the items is no longer available.");
    if (!product.inStock) throw new OrderError(`"${product.title}" is out of stock.`);
    if (product.sizes.length > 0 && !product.sizes.includes(line.size)) {
      throw new OrderError(`Please choose a valid size for "${product.title}".`);
    }
    if (product.colors.length > 0 && !product.colors.includes(line.color)) {
      throw new OrderError(`Please choose a valid color for "${product.title}".`);
    }
    return {
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: product.images[0] ?? "",
      size: line.size || undefined,
      color: line.color || undefined,
      quantity: line.quantity,
      unitPrice: product.sellingPrice,
      sourceUrl: product.sourceUrl,
      meeshoCost: product.meeshoCost,
      profitPerUnit: product.profitPerUnit,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const shippingFee = computeShippingFee(subtotal);

  const order: AdminOrder = {
    id: generateOrderId(),
    createdAt: new Date().toISOString(),
    paymentMode: request.paymentMode,
    items,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    shipping: request.shipping,
    status: "New",
    netProfit: items.reduce((sum, i) => sum + i.profitPerUnit * i.quantity, 0),
  };

  saveOrder(order);
  const notified = await sendTelegramAlert(order);
  return { order, notified };
}

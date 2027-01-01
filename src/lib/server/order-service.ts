import "server-only";

import { DEFAULT_SETTINGS } from "@/lib/settings";
import { getStore } from "@/lib/server/store";
import { sendTelegramAlert } from "@/lib/server/telegram";
import { computeShippingFee } from "@/lib/shipping";
import type { OrderRequest } from "@/lib/validation";
import type { AdminOrder, AdminOrderItem, PublicOrder } from "@/types";

export class OrderError extends Error {}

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
 * Builds an order from product IDs only. Prices, availability, shipping rules and supplier data
 * always come from the server-side store; nothing price-related is trusted from the browser.
 */
export async function placeOrder(
  request: OrderRequest,
): Promise<{ order: AdminOrder; notified: boolean }> {
  const store = getStore();
  const [products, settings] = await Promise.all([
    store.listProducts(),
    store.getSettings().catch(() => ({ ...DEFAULT_SETTINGS })),
  ]);

  if (request.paymentMode === "COD" && !settings.codEnabled) {
    throw new OrderError("Cash on Delivery is currently unavailable. Please pay with UPI.");
  }

  const catalogue = new Map(products.map((p) => [p.id, p]));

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
    if (product.soldOutOptions.includes(line.size) || product.soldOutOptions.includes(line.color)) {
      throw new OrderError(`The selected option for "${product.title}" is sold out.`);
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
  const shippingFee = computeShippingFee(subtotal, settings);

  const order = await store.insertOrder({
    createdAt: new Date().toISOString(),
    paymentMode: request.paymentMode,
    items,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    shipping: request.shipping,
    status: "New",
    netProfit: items.reduce((sum, i) => sum + i.profitPerUnit * i.quantity, 0),
  });

  const notified = await sendTelegramAlert(order);
  return { order, notified };
}

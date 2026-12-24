import "server-only";

import type { AdminOrder } from "@/types";

/**
 * Best-effort, in-memory order buffer so the admin dashboard can pull new orders.
 * It is NOT durable (lost on restart and per serverless instance). The Telegram alert is
 * the durable record until you switch to Supabase (see supabase/schema.sql).
 */
const globalStore = globalThis as unknown as { __mkOrders?: Map<string, AdminOrder> };
const orders = (globalStore.__mkOrders ??= new Map<string, AdminOrder>());

const MAX_ORDERS = 500;

export function saveOrder(order: AdminOrder): void {
  orders.set(order.id, order);
  if (orders.size > MAX_ORDERS) {
    const oldest = orders.keys().next().value;
    if (oldest) orders.delete(oldest);
  }
}

export function hasOrder(id: string): boolean {
  return orders.has(id);
}

export function listOrders(): AdminOrder[] {
  return [...orders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

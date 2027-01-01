import "server-only";

import { randomInt } from "node:crypto";
import { getSeedAdminProducts } from "@/lib/db/seed";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { StoreUnsupportedError, type StoreBackend } from "@/lib/server/store/types";
import type { AdminOrder, StoreSettings } from "@/types";

/**
 * Zero-config fallback: the catalogue is the seed data; orders and settings live in process
 * memory (lost on restart, per serverless instance). Connect Supabase for durability.
 */
interface MemoryState {
  orders: Map<string, AdminOrder>;
  settings: StoreSettings;
}

const g = globalThis as unknown as { __mkMemory?: MemoryState };
const state = (g.__mkMemory ??= { orders: new Map(), settings: { ...DEFAULT_SETTINGS } });

const EPOCH = Date.UTC(2025, 0, 1);
const MAX_ORDERS = 500;

function newOrderId(): string {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const seconds = Math.floor((Date.now() - EPOCH) / 1000).toString(36).toUpperCase();
    const suffix = randomInt(0, 1296).toString(36).toUpperCase().padStart(2, "0");
    const id = `MK-${seconds}${suffix}`;
    if (!state.orders.has(id)) return id;
  }
  throw new Error("Could not generate an order ID. Please try again.");
}

export const memoryStore: StoreBackend = {
  mode: "memory",

  async listProducts() {
    return getSeedAdminProducts();
  },
  async upsertProducts() {
    throw new StoreUnsupportedError("Connect Supabase to save products for customers.");
  },
  async deleteProduct() {
    throw new StoreUnsupportedError("Connect Supabase to delete products.");
  },

  async listOrders() {
    return [...state.orders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async insertOrder(draft) {
    const order: AdminOrder = { ...draft, id: newOrderId() };
    state.orders.set(order.id, order);
    if (state.orders.size > MAX_ORDERS) {
      const oldest = state.orders.keys().next().value;
      if (oldest) state.orders.delete(oldest);
    }
    return order;
  },
  async updateOrderStatus(id, status) {
    const order = state.orders.get(id);
    if (!order) return null;
    const updated = { ...order, status };
    state.orders.set(id, updated);
    return updated;
  },

  async getSettings() {
    return { ...state.settings };
  },
  async saveSettings(settings) {
    state.settings = { ...settings };
    return { ...state.settings };
  },
};

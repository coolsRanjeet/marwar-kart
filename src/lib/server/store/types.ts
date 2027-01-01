import type { AdminOrder, AdminProduct, OrderStatus, StoreSettings } from "@/types";

export interface ReadOptions {
  /** Seconds the result may be cached by Next.js. Omit for always-fresh (admin, orders). */
  revalidate?: number;
}

/** Server-side persistence. Implemented by Supabase (durable) and memory (zero-config fallback). */
export interface StoreBackend {
  readonly mode: "supabase" | "memory";
  listProducts(opts?: ReadOptions): Promise<AdminProduct[]>;
  upsertProducts(products: AdminProduct[]): Promise<void>;
  deleteProduct(id: string): Promise<void>;
  listOrders(): Promise<AdminOrder[]>;
  /** Assigns the order id (database sequence, or generated in memory). */
  insertOrder(order: Omit<AdminOrder, "id">): Promise<AdminOrder>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<AdminOrder | null>;
  getSettings(opts?: ReadOptions): Promise<StoreSettings>;
  saveSettings(settings: StoreSettings): Promise<StoreSettings>;
}

export class StoreUnsupportedError extends Error {}

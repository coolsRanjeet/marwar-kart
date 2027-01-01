import type { AdminProductInput } from "@/lib/validation";
import type { AdminOrder, AdminProduct, OrderStatus, StagedProduct } from "@/types";

/**
 * Repository contracts used by the admin UI. Methods are async so a Supabase/Postgres
 * implementation can replace the localStorage one without touching any component.
 */
export interface ProductRepository {
  list(): Promise<AdminProduct[]>;
  create(input: AdminProductInput): Promise<AdminProduct>;
  update(id: string, input: AdminProductInput): Promise<AdminProduct>;
  setInStock(id: string, inStock: boolean): Promise<AdminProduct>;
  duplicate(id: string): Promise<AdminProduct>;
  remove(id: string): Promise<void>;
  /** Publishes staged imports. Existing products (same Meesho id or URL) are updated, not duplicated. */
  publish(drafts: StagedProduct[]): Promise<PublishResult>;
  /** Loads sample products into an empty durable store. Not available for localStorage. */
  seedSamples?(): Promise<number>;
}

export interface PublishResult {
  created: number;
  updated: number;
}

export interface OrderRepository {
  list(): Promise<AdminOrder[]>;
  /** Adds orders that aren't known yet. Existing orders keep their local status. */
  merge(incoming: AdminOrder[]): Promise<AdminOrder[]>;
  updateStatus(id: string, status: OrderStatus): Promise<AdminOrder>;
}

/** "local" = this browser's localStorage; "supabase" = shared, durable, customer-facing. */
export type StorageMode = "local" | "supabase";

export interface AdminRepositories {
  mode: StorageMode;
  products: ProductRepository;
  orders: OrderRepository;
}

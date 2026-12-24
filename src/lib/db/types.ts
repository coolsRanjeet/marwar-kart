import type { AdminProductInput } from "@/lib/validation";
import type { AdminOrder, AdminProduct, OrderStatus } from "@/types";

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
  /** Discards local edits and re-fetches the seed catalogue. */
  reset(): Promise<AdminProduct[]>;
}

export interface OrderRepository {
  list(): Promise<AdminOrder[]>;
  /** Adds orders that aren't known yet. Existing orders keep their local status. */
  merge(incoming: AdminOrder[]): Promise<AdminOrder[]>;
  updateStatus(id: string, status: OrderStatus): Promise<AdminOrder>;
}

export interface AdminRepositories {
  products: ProductRepository;
  orders: OrderRepository;
}

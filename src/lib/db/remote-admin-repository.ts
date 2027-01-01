import { adminFetch } from "@/lib/db/http";
import { productToInput } from "@/lib/db/product-builder";
import type { AdminRepositories, OrderRepository, ProductRepository, PublishResult } from "@/lib/db/types";
import type { AdminProductInput } from "@/lib/validation";
import type { AdminOrder, AdminProduct, OrderStatus, StagedProduct } from "@/types";

class RemoteProductRepository implements ProductRepository {
  async list(): Promise<AdminProduct[]> {
    return (await adminFetch<{ products: AdminProduct[] }>("/api/admin/products")).products;
  }

  async create(input: AdminProductInput): Promise<AdminProduct> {
    return (await adminFetch<{ product: AdminProduct }>("/api/admin/products", { method: "POST", body: { input } })).product;
  }

  async update(id: string, input: AdminProductInput): Promise<AdminProduct> {
    return (
      await adminFetch<{ product: AdminProduct }>(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: { input },
      })
    ).product;
  }

  private async find(id: string): Promise<AdminProduct> {
    const found = (await this.list()).find((p) => p.id === id);
    if (!found) throw new Error("Product not found");
    return found;
  }

  async setInStock(id: string, inStock: boolean): Promise<AdminProduct> {
    return this.update(id, { ...productToInput(await this.find(id)), inStock });
  }

  async duplicate(id: string): Promise<AdminProduct> {
    const existing = await this.find(id);
    return this.create({
      ...productToInput(existing),
      title: `${existing.title} (Copy)`,
      inStock: false,
      isTrending: false,
      meeshoProductId: null,
    });
  }

  async remove(id: string): Promise<void> {
    await adminFetch(`/api/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" });
  }

  publish(drafts: StagedProduct[]): Promise<PublishResult> {
    return adminFetch<PublishResult>("/api/admin/products/publish", { method: "POST", body: { drafts } });
  }

  async seedSamples(): Promise<number> {
    return (await adminFetch<{ count: number }>("/api/admin/products/seed", { method: "POST" })).count;
  }
}

class RemoteOrderRepository implements OrderRepository {
  async list(): Promise<AdminOrder[]> {
    return (await adminFetch<{ orders: AdminOrder[] }>("/api/admin/orders")).orders;
  }

  /** The server is the source of truth, so incoming orders replace local state. */
  async merge(incoming: AdminOrder[]): Promise<AdminOrder[]> {
    return incoming;
  }

  async updateStatus(id: string, status: OrderStatus): Promise<AdminOrder> {
    return (
      await adminFetch<{ order: AdminOrder }>(`/api/admin/orders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: { status },
      })
    ).order;
  }
}

/** Repositories backed by the admin API routes (Supabase). Same interfaces as the localStorage ones. */
export function createRemoteAdminRepositories(): AdminRepositories {
  return { mode: "supabase", products: new RemoteProductRepository(), orders: new RemoteOrderRepository() };
}

import { buildAdminProduct, newId, productToInput, uniqueSlug } from "@/lib/db/product-builder";
import { hasKey, readJSON, writeJSON } from "@/lib/db/local-storage";
import { applyImport } from "@/lib/import/staging";
import type { AdminRepositories, OrderRepository, ProductRepository, PublishResult } from "@/lib/db/types";
import { adminProductInputSchema, type AdminProductInput } from "@/lib/validation";
import type { AdminOrder, AdminProduct, OrderStatus, StagedProduct } from "@/types";

const PRODUCTS_KEY = "mk:admin:products:v1";
const ORDERS_KEY = "mk:admin:orders:v1";

const isArray = (v: unknown): v is unknown[] => Array.isArray(v);

function readProducts(): AdminProduct[] {
  return readJSON<unknown[]>(PRODUCTS_KEY, [], isArray) as AdminProduct[];
}

function parseInput(input: AdminProductInput): AdminProductInput {
  const result = adminProductInputSchema.safeParse(input);
  if (!result.success) {
    throw new Error(result.error.issues[0]?.message ?? "Invalid product");
  }
  return result.data;
}

class LocalProductRepository implements ProductRepository {
  constructor(private readonly loadSeed: () => Promise<AdminProduct[]>) {}

  private save(items: AdminProduct[]): void {
    if (!writeJSON(PRODUCTS_KEY, items)) {
      throw new Error("Could not save. Browser storage is full or blocked.");
    }
  }

  async list(): Promise<AdminProduct[]> {
    if (!hasKey(PRODUCTS_KEY)) {
      const seed = await this.loadSeed();
      writeJSON(PRODUCTS_KEY, seed);
      return seed;
    }
    return readProducts();
  }

  async create(input: AdminProductInput): Promise<AdminProduct> {
    const data = parseInput(input);
    const items = await this.list();
    const product = buildAdminProduct(data, {
      id: newId(),
      slug: uniqueSlug(
        data.title,
        items.map((p) => p.slug),
      ),
      createdAt: new Date().toISOString(),
    });
    this.save([product, ...items]);
    return product;
  }

  async update(id: string, input: AdminProductInput): Promise<AdminProduct> {
    const data = parseInput(input);
    const items = await this.list();
    const existing = items.find((p) => p.id === id);
    if (!existing) throw new Error("Product not found");
    const product = buildAdminProduct(data, {
      id: existing.id,
      slug: existing.slug,
      createdAt: existing.createdAt,
    });
    this.save(items.map((p) => (p.id === id ? product : p)));
    return product;
  }

  async setInStock(id: string, inStock: boolean): Promise<AdminProduct> {
    const existing = (await this.list()).find((p) => p.id === id);
    if (!existing) throw new Error("Product not found");
    return this.update(id, { ...productToInput(existing), inStock });
  }

  async duplicate(id: string): Promise<AdminProduct> {
    const existing = (await this.list()).find((p) => p.id === id);
    if (!existing) throw new Error("Product not found");
    return this.create({
      ...productToInput(existing),
      title: `${existing.title} (Copy)`,
      inStock: false,
      isTrending: false,
      meeshoProductId: null,
    });
  }

  async remove(id: string): Promise<void> {
    const items = await this.list();
    this.save(items.filter((p) => p.id !== id));
  }

  async publish(drafts: StagedProduct[]): Promise<PublishResult> {
    const items = await this.list();
    const outcome = applyImport(items, drafts);
    const changed = new Map(outcome.toUpsert.map((p) => [p.id, p]));
    const merged = items.map((p) => changed.get(p.id) ?? p);
    const known = new Set(items.map((p) => p.id));
    this.save([...outcome.toUpsert.filter((p) => !known.has(p.id)), ...merged]);
    return { created: outcome.created, updated: outcome.updated };
  }
}

class LocalOrderRepository implements OrderRepository {
  private read(): AdminOrder[] {
    return readJSON<unknown[]>(ORDERS_KEY, [], isArray) as AdminOrder[];
  }

  private save(orders: AdminOrder[]): void {
    writeJSON(ORDERS_KEY, orders);
  }

  async list(): Promise<AdminOrder[]> {
    return this.read().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async merge(incoming: AdminOrder[]): Promise<AdminOrder[]> {
    const current = this.read();
    const known = new Set(current.map((o) => o.id));
    const added = incoming.filter((o) => !known.has(o.id));
    if (added.length > 0) this.save([...added, ...current]);
    return this.list();
  }

  async updateStatus(id: string, status: OrderStatus): Promise<AdminOrder> {
    const orders = this.read();
    const order = orders.find((o) => o.id === id);
    if (!order) throw new Error("Order not found");
    const updated = { ...order, status };
    this.save(orders.map((o) => (o.id === id ? updated : o)));
    return updated;
  }
}

/** localStorage-backed repositories (default). Swap this factory for a Supabase one later. */
export function createLocalAdminRepositories(
  loadSeedProducts: () => Promise<AdminProduct[]>,
): AdminRepositories {
  return {
    mode: "local",
    products: new LocalProductRepository(loadSeedProducts),
    orders: new LocalOrderRepository(),
  };
}

import "server-only";

import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { ReadOptions, StoreBackend } from "@/lib/server/store/types";
import type {
  AdminOrder,
  AdminOrderItem,
  AdminProduct,
  Category,
  MarginType,
  OrderStatus,
  PaymentMode,
  ProductSpec,
  StoreSettings,
} from "@/types";

/** Minimal PostgREST client (no SDK). Server-only: uses the service-role key. */
function config(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return url && key ? { url, key } : null;
}

export function isSupabaseConfigured(): boolean {
  return config() !== null;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  prefer?: string;
  revalidate?: number;
}

async function rest<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const cfg = config();
  if (!cfg) throw new Error("Supabase is not configured.");

  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    method: opts.method ?? "GET",
    headers: {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      "Content-Type": "application/json",
      ...(opts.prefer ? { Prefer: opts.prefer } : {}),
    },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    ...(opts.revalidate !== undefined ? { next: { revalidate: opts.revalidate } } : { cache: "no-store" as const }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    // The body can echo column names but never the key. Keep it short.
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    throw new Error(`Supabase ${opts.method ?? "GET"} ${path.split("?")[0]} failed (${res.status}): ${detail}`);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Values interpolated into a PostgREST filter must be URL-encoded. */
const eq = (value: string) => `eq.${encodeURIComponent(value)}`;

// ----------------------------------------------------------------- row mapping

interface ProductRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: Category;
  images: string[];
  sizes: string[];
  colors: string[];
  highlights: string[] | null;
  specs: ProductSpec[] | null;
  rating: number | null;
  sold_out_options: string[] | null;
  source_url: string;
  meesho_product_id: string | null;
  meesho_cost: number;
  margin_type: MarginType;
  margin_value: number;
  profit_per_unit: number;
  selling_price: number;
  mrp: number;
  mrp_is_manual: boolean;
  in_stock: boolean;
  is_trending: boolean;
  created_at: string;
}

function rowToProduct(r: ProductRow): AdminProduct {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description,
    category: r.category,
    images: r.images ?? [],
    sizes: r.sizes ?? [],
    colors: r.colors ?? [],
    highlights: r.highlights ?? [],
    specs: r.specs ?? [],
    rating: r.rating === null ? null : Number(r.rating),
    soldOutOptions: r.sold_out_options ?? [],
    sourceUrl: r.source_url,
    meeshoProductId: r.meesho_product_id,
    meeshoCost: Number(r.meesho_cost),
    marginType: r.margin_type,
    marginValue: Number(r.margin_value),
    profitPerUnit: Number(r.profit_per_unit),
    sellingPrice: Number(r.selling_price),
    mrp: Number(r.mrp),
    mrpIsManual: r.mrp_is_manual,
    inStock: r.in_stock,
    isTrending: r.is_trending,
    createdAt: r.created_at,
  };
}

function productToRow(p: AdminProduct) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    category: p.category,
    images: p.images,
    sizes: p.sizes,
    colors: p.colors,
    highlights: p.highlights,
    specs: p.specs,
    rating: p.rating,
    sold_out_options: p.soldOutOptions,
    source_url: p.sourceUrl,
    meesho_product_id: p.meeshoProductId,
    meesho_cost: p.meeshoCost,
    margin_type: p.marginType,
    margin_value: p.marginValue,
    profit_per_unit: p.profitPerUnit,
    selling_price: p.sellingPrice,
    mrp: p.mrp,
    mrp_is_manual: p.mrpIsManual,
    in_stock: p.inStock,
    is_trending: p.isTrending,
    created_at: p.createdAt,
  };
}

interface OrderItemRow {
  product_id: string | null;
  slug: string;
  title: string;
  image: string;
  size: string | null;
  color: string | null;
  quantity: number;
  unit_price: number;
  source_url: string;
  meesho_cost: number;
  profit_per_unit: number;
}

interface OrderRow {
  id: string;
  created_at: string;
  payment_mode: PaymentMode;
  status: OrderStatus;
  customer_name: string;
  phone: string;
  address: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  net_profit: number;
  order_items?: OrderItemRow[];
}

function rowToOrder(r: OrderRow): AdminOrder {
  const items: AdminOrderItem[] = (r.order_items ?? []).map((i) => ({
    productId: i.product_id ?? "",
    slug: i.slug,
    title: i.title,
    image: i.image,
    size: i.size ?? undefined,
    color: i.color ?? undefined,
    quantity: i.quantity,
    unitPrice: Number(i.unit_price),
    sourceUrl: i.source_url,
    meeshoCost: Number(i.meesho_cost),
    profitPerUnit: Number(i.profit_per_unit),
  }));
  return {
    id: r.id,
    createdAt: r.created_at,
    paymentMode: r.payment_mode,
    status: r.status,
    shipping: {
      fullName: r.customer_name,
      phone: r.phone,
      address: r.address,
      landmark: r.landmark || undefined,
      city: r.city,
      state: r.state,
      pincode: r.pincode,
    },
    items,
    subtotal: Number(r.subtotal),
    shippingFee: Number(r.shipping_fee),
    total: Number(r.total),
    netProfit: Number(r.net_profit),
  };
}

interface SettingsRow {
  markup_type: MarginType;
  markup_value: number;
  cod_enabled: boolean;
  free_shipping_threshold: number;
  shipping_fee: number;
}

const ORDER_SELECT = "select=*,order_items(*)";

export const supabaseStore: StoreBackend = {
  mode: "supabase",

  async listProducts(opts?: ReadOptions) {
    const rows = await rest<ProductRow[]>("products?select=*&order=created_at.desc&limit=1000", {
      revalidate: opts?.revalidate,
    });
    return rows.map(rowToProduct);
  },

  async upsertProducts(products) {
    if (products.length === 0) return;
    await rest("products?on_conflict=id", {
      method: "POST",
      body: products.map(productToRow),
      prefer: "resolution=merge-duplicates,return=minimal",
    });
  },

  async deleteProduct(id) {
    await rest(`products?id=${eq(id)}`, { method: "DELETE", prefer: "return=minimal" });
  },

  async listOrders() {
    const rows = await rest<OrderRow[]>(`orders?${ORDER_SELECT}&order=created_at.desc&limit=500`);
    return rows.map(rowToOrder);
  },

  async insertOrder(draft) {
    const [created] = await rest<OrderRow[]>("orders", {
      method: "POST",
      prefer: "return=representation",
      body: {
        created_at: draft.createdAt,
        payment_mode: draft.paymentMode,
        status: draft.status,
        customer_name: draft.shipping.fullName,
        phone: draft.shipping.phone,
        address: draft.shipping.address,
        landmark: draft.shipping.landmark ?? "",
        city: draft.shipping.city,
        state: draft.shipping.state,
        pincode: draft.shipping.pincode,
        subtotal: draft.subtotal,
        shipping_fee: draft.shippingFee,
        total: draft.total,
        net_profit: draft.netProfit,
      },
    });

    try {
      await rest("order_items", {
        method: "POST",
        prefer: "return=minimal",
        body: draft.items.map((i) => ({
          order_id: created.id,
          product_id: i.productId,
          slug: i.slug,
          title: i.title,
          image: i.image,
          size: i.size ?? null,
          color: i.color ?? null,
          quantity: i.quantity,
          unit_price: i.unitPrice,
          source_url: i.sourceUrl,
          meesho_cost: i.meeshoCost,
          profit_per_unit: i.profitPerUnit,
        })),
      });
    } catch (error) {
      // Don't leave an order without items behind.
      await rest(`orders?id=${eq(created.id)}`, { method: "DELETE", prefer: "return=minimal" }).catch(() => undefined);
      throw error;
    }
    return { ...draft, id: created.id, createdAt: created.created_at };
  },

  async updateOrderStatus(id, status) {
    const rows = await rest<OrderRow[]>(`orders?id=${eq(id)}&${ORDER_SELECT}`, {
      method: "PATCH",
      body: { status },
      prefer: "return=representation",
    });
    return rows[0] ? rowToOrder(rows[0]) : null;
  },

  async getSettings(opts?: ReadOptions): Promise<StoreSettings> {
    const rows = await rest<SettingsRow[]>("store_settings?id=eq.1&select=*", { revalidate: opts?.revalidate });
    const r = rows[0];
    if (!r) return { ...DEFAULT_SETTINGS };
    return {
      markupType: r.markup_type,
      markupValue: Number(r.markup_value),
      codEnabled: r.cod_enabled,
      freeShippingThreshold: Number(r.free_shipping_threshold),
      shippingFee: Number(r.shipping_fee),
    };
  },

  async saveSettings(s) {
    await rest("store_settings?on_conflict=id", {
      method: "POST",
      prefer: "resolution=merge-duplicates,return=minimal",
      body: {
        id: 1,
        markup_type: s.markupType,
        markup_value: s.markupValue,
        cod_enabled: s.codEnabled,
        free_shipping_threshold: s.freeShippingThreshold,
        shipping_fee: s.shippingFee,
        updated_at: new Date().toISOString(),
      },
    });
    return s;
  },
};

import type { CATEGORIES, ORDER_STATUSES, PAYMENT_MODES } from "@/lib/constants";

export type Category = (typeof CATEGORIES)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentMode = (typeof PAYMENT_MODES)[number];
export type MarginType = "fixed" | "percentage";

export interface ProductSpec {
  label: string;
  value: string;
}

/** Store-wide rules editable from /admin/settings. */
export interface StoreSettings {
  /** Default markup applied to imported products. */
  markupType: MarginType;
  markupValue: number;
  codEnabled: boolean;
  freeShippingThreshold: number;
  shippingFee: number;
}

/**
 * Customer-safe product. This is the ONLY product shape that may reach the browser
 * on the public storefront. It has no supplier URL, cost, margin or profit.
 */
export interface PublicProduct {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: Category;
  images: string[];
  sizes: string[];
  colors: string[];
  sellingPrice: number;
  mrp: number;
  inStock: boolean;
  isTrending: boolean;
  /** 0-5, shown only when present. */
  rating: number | null;
  highlights: string[];
  specs: ProductSpec[];
  /** Size or color names that are currently sold out. */
  soldOutOptions: string[];
  /** ISO date, used for the "Newest" sort. */
  createdAt: string;
}

/** Full product record including private supplier data. Admin-only. */
export interface AdminProduct extends PublicProduct {
  /** Private Meesho product link. */
  sourceUrl: string;
  /** Meesho's own product id, used to stop duplicate imports. */
  meeshoProductId: string | null;
  /** Meesho cost per unit, INR. */
  meeshoCost: number;
  marginType: MarginType;
  marginValue: number;
  profitPerUnit: number;
  /** True when the admin typed an MRP; false when it is auto-generated. */
  mrpIsManual: boolean;
}

export interface ShippingDetails {
  fullName: string;
  phone: string;
  address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface PublicOrderItem {
  productId: string;
  title: string;
  image: string;
  size?: string;
  color?: string;
  quantity: number;
  unitPrice: number;
}

/** What the customer gets back after ordering. No private data. */
export interface PublicOrder {
  id: string;
  createdAt: string;
  paymentMode: PaymentMode;
  items: PublicOrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  shipping: ShippingDetails;
}

export interface AdminOrderItem extends PublicOrderItem {
  slug: string;
  sourceUrl: string;
  meeshoCost: number;
  profitPerUnit: number;
}

/** Order with private supplier data and tracking status. Admin-only. */
export interface AdminOrder extends Omit<PublicOrder, "items"> {
  items: AdminOrderItem[];
  status: OrderStatus;
  /** Sum of profitPerUnit x quantity over items (excludes shipping fee). */
  netProfit: number;
}

export interface CartItem {
  /** `${productId}|${size}|${color}` */
  key: string;
  productId: string;
  slug: string;
  title: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  /** Display price only. The server re-prices every order. */
  unitPrice: number;
  mrp: number;
}

/** A product waiting in the import review queue. Admin-only. */
export interface StagedProduct {
  stagingId: string;
  sourceUrl: string;
  meeshoProductId: string | null;
  title: string;
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  category: Category;
  images: string[];
  sizes: string[];
  colors: string[];
  /** Supplier price in INR. */
  meeshoCost: number;
  marginType: MarginType;
  marginValue: number;
  /** Null = auto-generate. */
  mrp: number | null;
  rating: number | null;
  inStock: boolean;
  /** Set when this product is already in the catalogue; publishing updates it. */
  duplicateOfId: string | null;
  warnings: string[];
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MAX_QTY_PER_ITEM } from "@/lib/constants";
import { readJSON, writeJSON } from "@/lib/db/local-storage";
import type { CartItem, PublicProduct } from "@/types";

const CART_KEY = "mk:cart:v1";

interface AddArgs {
  product: PublicProduct;
  size: string;
  color: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  /** False during SSR and the first client render. Gate cart-dependent UI on this to avoid hydration mismatches. */
  hydrated: boolean;
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (args: AddArgs) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function isArray(v: unknown): v is unknown[] {
  return Array.isArray(v);
}

function isCartItem(v: unknown): v is CartItem {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.key === "string" &&
    typeof o.productId === "string" &&
    typeof o.quantity === "number" &&
    typeof o.unitPrice === "number" &&
    typeof o.title === "string"
  );
}

function loadCart(): CartItem[] {
  const raw = readJSON<unknown[]>(CART_KEY, [], isArray);
  return raw.filter(isCartItem).map((i) => ({
    ...i,
    quantity: Math.min(Math.max(1, Math.floor(i.quantity)), MAX_QTY_PER_ITEM),
  }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setItems(loadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeJSON(CART_KEY, items);
  }, [items, hydrated]);

  // Keep multiple tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setItems(loadCart());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem = useCallback(({ product, size, color, quantity }: AddArgs) => {
    const key = `${product.id}|${size}|${color}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? {
                ...i,
                quantity: Math.min(i.quantity + quantity, MAX_QTY_PER_ITEM),
                unitPrice: product.sellingPrice,
                mrp: product.mrp,
              }
            : i,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          title: product.title,
          image: product.images[0] ?? "",
          size,
          color,
          quantity: Math.min(quantity, MAX_QTY_PER_ITEM),
          unitPrice: product.sellingPrice,
          mrp: product.mrp,
        },
      ];
    });
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(Math.max(1, quantity), MAX_QTY_PER_ITEM) } : i,
      ),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((n, i) => n + i.unitPrice * i.quantity, 0),
      isOpen,
      openCart,
      closeCart,
      addItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [items, hydrated, isOpen, openCart, closeCart, addItem, setQuantity, removeItem, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

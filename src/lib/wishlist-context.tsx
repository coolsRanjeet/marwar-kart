"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { readJSON, writeJSON } from "@/lib/db/local-storage";

const KEY = "mk:wishlist:v1";

interface WishlistValue {
  ids: string[];
  /** False until localStorage has been read. Gate UI on this to avoid hydration mismatches. */
  hydrated: boolean;
  has: (id: string) => boolean;
  /** Returns true when the product was added, false when removed. */
  toggle: (id: string) => boolean;
}

const WishlistContext = createContext<WishlistValue | null>(null);

function isStringList(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setIds(readJSON<string[]>(KEY, [], isStringList));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeJSON(KEY, ids);
  }, [ids, hydrated]);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const toggle = useCallback(
    (id: string) => {
      const adding = !ids.includes(id);
      setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
      return adding;
    },
    [ids],
  );

  const value = useMemo(() => ({ ids, hydrated, has, toggle }), [ids, hydrated, has, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}

import { readJSON, writeJSON } from "@/lib/db/local-storage";
import type { PublicOrder } from "@/types";

const KEY = "mk:last-order:v1";

function isPublicOrder(v: unknown): v is PublicOrder {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return typeof o.id === "string" && typeof o.total === "number" && Array.isArray(o.items);
}

export function saveLastOrder(order: PublicOrder): void {
  writeJSON(KEY, order);
}

export function loadLastOrder(): PublicOrder | null {
  return readJSON<PublicOrder | null>(KEY, null, (v): v is PublicOrder | null => v === null || isPublicOrder(v));
}

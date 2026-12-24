import type { MarginType } from "@/types";

export interface PricingInput {
  meeshoCost: number;
  marginType: MarginType;
  marginValue: number;
  /** Manually entered MRP. Ignored unless it is higher than the selling price. */
  mrp?: number | null;
}

export interface PricingResult {
  sellingPrice: number;
  profitPerUnit: number;
  mrp: number;
  mrpIsManual: boolean;
}

function safe(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Rounds up to the next price ending in 9 when that is at most 5 rupees away
 * (304 -> 309, 300 -> 300). Only ever rounds up, so profit never shrinks.
 */
export function roundToCharmPrice(price: number): number {
  const nextNine = Math.ceil((price + 1) / 10) * 10 - 1;
  return nextNine - price <= 5 ? nextNine : price;
}

/** A slightly higher "MRP" for strikethrough display, ending in 9. */
export function autoMrp(sellingPrice: number): number {
  const mrp = Math.ceil((sellingPrice * 1.35) / 10) * 10 - 1;
  return mrp > sellingPrice ? mrp : sellingPrice + 10;
}

/**
 * - fixed:      sellingPrice = meeshoCost + marginValue (exact, so what you type is what you get)
 * - percentage: sellingPrice = round(meeshoCost * (1 + marginValue / 100)), then charm-rounded
 */
export function calculatePricing(input: PricingInput): PricingResult {
  const cost = safe(input.meeshoCost);
  const margin = safe(input.marginValue);

  const sellingPrice =
    input.marginType === "fixed"
      ? Math.round(cost + margin)
      : roundToCharmPrice(Math.round(cost * (1 + margin / 100)));

  const manual = input.mrp != null && Number.isFinite(input.mrp) && input.mrp > sellingPrice;

  return {
    sellingPrice,
    profitPerUnit: sellingPrice - Math.round(cost),
    mrp: manual ? Math.round(input.mrp as number) : autoMrp(sellingPrice),
    mrpIsManual: manual,
  };
}

export function discountPercent(sellingPrice: number, mrp: number): number {
  if (mrp <= sellingPrice || mrp <= 0) return 0;
  return Math.round(((mrp - sellingPrice) / mrp) * 100);
}

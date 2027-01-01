import type { StoreSettings } from "@/types";

export type ShippingRules = Pick<StoreSettings, "freeShippingThreshold" | "shippingFee">;

export function computeShippingFee(subtotal: number, rules: ShippingRules): number {
  return subtotal === 0 || subtotal >= rules.freeShippingThreshold ? 0 : rules.shippingFee;
}

export interface DeliveryEstimate {
  minDays: number;
  maxDays: number;
  region: string;
}

/** Mocked estimator based on the first digit of the PIN code (India Post zones). */
export function estimateDelivery(pincode: string): DeliveryEstimate | null {
  if (!/^[1-9]\d{5}$/.test(pincode)) return null;
  switch (pincode[0]) {
    case "3": // Rajasthan, Gujarat (our home region)
      return { minDays: 3, maxDays: 5, region: "Rajasthan & Gujarat" };
    case "1":
    case "2":
      return { minDays: 4, maxDays: 6, region: "North India" };
    case "4":
      return { minDays: 4, maxDays: 6, region: "West India" };
    case "5":
    case "6":
      return { minDays: 5, maxDays: 8, region: "South India" };
    case "7":
    case "8":
      return { minDays: 6, maxDays: 9, region: "East & North-East India" };
    default:
      return { minDays: 5, maxDays: 8, region: "Central India" };
  }
}

export function formatDeliveryWindow(estimate: DeliveryEstimate, from: Date = new Date()): string {
  const fmt = (days: number) => {
    const d = new Date(from);
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };
  return `${fmt(estimate.minDays)} - ${fmt(estimate.maxDays)}`;
}

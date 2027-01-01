import { z } from "zod";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/constants";
import type { StoreSettings } from "@/types";

export const DEFAULT_SETTINGS: StoreSettings = {
  markupType: "percentage",
  markupValue: 30,
  codEnabled: true,
  freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  shippingFee: SHIPPING_FEE,
};

export const settingsSchema = z.object({
  markupType: z.enum(["fixed", "percentage"]),
  markupValue: z.number({ invalid_type_error: "Enter a markup" }).min(0).max(100_000),
  codEnabled: z.boolean(),
  freeShippingThreshold: z.number({ invalid_type_error: "Enter a threshold" }).int().min(0).max(100_000),
  shippingFee: z.number({ invalid_type_error: "Enter a fee" }).int().min(0).max(5_000),
});

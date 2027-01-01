import { z } from "zod";
import {
  CATEGORIES,
  INDIAN_STATES,
  MAX_QTY_PER_ITEM,
  ORDER_STATUSES,
  PAYMENT_MODES,
} from "@/lib/constants";

const trimmed = (min: number, max: number, label: string) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(min, min <= 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} is too long`);

export const shippingSchema = z.object({
  fullName: trimmed(2, 80, "Full name"),
  phone: z
    .string({ required_error: "Phone number is required" })
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number starting with 6-9"),
  address: trimmed(10, 250, "Address"),
  landmark: z.string().trim().max(100, "Landmark is too long").optional().default(""),
  city: trimmed(2, 60, "City"),
  state: z.enum(INDIAN_STATES, { errorMap: () => ({ message: "Select your state" }) }),
  pincode: z
    .string({ required_error: "PIN code is required" })
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
});

export const orderRequestSchema = z.object({
  paymentMode: z.enum(PAYMENT_MODES, { errorMap: () => ({ message: "Choose a payment method" }) }),
  shipping: shippingSchema,
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(64),
        size: z.string().max(40).optional().default(""),
        color: z.string().max(40).optional().default(""),
        quantity: z.number().int().min(1).max(MAX_QTY_PER_ITEM),
      }),
    )
    .min(1, "Your cart is empty")
    .max(20, "Too many items in one order"),
});

export type OrderRequest = z.infer<typeof orderRequestSchema>;
export type ShippingInput = z.input<typeof shippingSchema>;

export const orderStatusSchema = z.enum(ORDER_STATUSES);

const httpUrl = (label: string) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .url(`${label} must be a valid URL`)
    .refine((v) => /^https?:\/\//i.test(v), `${label} must start with http:// or https://`);

/** Admin product form / repository input. Prices are derived, never typed in directly. */
export const adminProductInputSchema = z.object({
  title: trimmed(3, 120, "Title"),
  description: z.string().trim().max(2000, "Description is too long").default(""),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: "Pick a category" }) }),
  sourceUrl: httpUrl("Meesho URL"),
  images: z
    .array(z.string().trim().min(1))
    .min(1, "Add at least one image URL")
    .max(8, "Up to 8 images")
    .refine((list) => list.every((u) => /^https?:\/\//i.test(u) || u.startsWith("/")), {
      message: "Image URLs must start with https://",
    }),
  sizes: z.array(z.string().trim().min(1).max(20)).max(20),
  colors: z.array(z.string().trim().min(1).max(30)).max(20),
  meeshoCost: z
    .number({ required_error: "Enter the Meesho cost", invalid_type_error: "Enter the Meesho cost" })
    .int("Use whole rupees")
    .min(1, "Cost must be at least ₹1")
    .max(1_000_000),
  marginType: z.enum(["fixed", "percentage"]),
  marginValue: z
    .number({ required_error: "Enter a margin", invalid_type_error: "Enter a margin" })
    .min(0, "Margin cannot be negative")
    .max(1_000_000),
  mrp: z.number().int().min(1).max(1_000_000).nullable().default(null),
  isTrending: z.boolean().default(false),
  inStock: z.boolean().default(true),
  rating: z.number().min(0).max(5).nullable().default(null),
  highlights: z.array(z.string().trim().min(1).max(200)).max(12).default([]),
  specs: z
    .array(z.object({ label: z.string().trim().min(1).max(40), value: z.string().trim().min(1).max(200) }))
    .max(20)
    .default([]),
  soldOutOptions: z.array(z.string().trim().min(1).max(40)).max(40).default([]),
  meeshoProductId: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{2,40}$/, "Invalid Meesho product id")
    .nullable()
    .default(null),
});

export type AdminProductInput = z.infer<typeof adminProductInputSchema>;

/** A staged (imported, not yet published) product, as posted to the publish endpoint. */
export const stagedProductSchema = z.object({
  stagingId: z.string().min(1).max(64),
  sourceUrl: httpUrl("Source URL"),
  meeshoProductId: adminProductInputSchema.shape.meeshoProductId,
  title: trimmed(3, 120, "Title"),
  description: z.string().trim().max(2000).default(""),
  highlights: adminProductInputSchema.shape.highlights,
  specs: adminProductInputSchema.shape.specs,
  category: adminProductInputSchema.shape.category,
  images: z.array(z.string().trim().min(1)).max(8),
  sizes: z.array(z.string().trim().min(1).max(20)).max(20),
  colors: z.array(z.string().trim().min(1).max(30)).max(20),
  meeshoCost: adminProductInputSchema.shape.meeshoCost,
  marginType: adminProductInputSchema.shape.marginType,
  marginValue: adminProductInputSchema.shape.marginValue,
  mrp: adminProductInputSchema.shape.mrp,
  rating: adminProductInputSchema.shape.rating,
  inStock: z.boolean(),
  duplicateOfId: z.string().nullable(),
  warnings: z.array(z.string()).default([]),
});

export const publishRequestSchema = z.object({
  drafts: z.array(stagedProductSchema).min(1).max(100),
});

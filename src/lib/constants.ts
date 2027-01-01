export const CATEGORIES = ["Footwear", "Ethnic Wear", "Home & Kitchen", "Accessories"] as const;

export const ORDER_STATUSES = [
  "New",
  "Ordered on Meesho",
  "Shipped",
  "Delivered",
  "RTO/Cancelled",
] as const;

export const CATEGORY_SLUGS: Record<(typeof CATEGORIES)[number], string> = {
  Footwear: "footwear",
  "Ethnic Wear": "ethnic-wear",
  "Home & Kitchen": "home-kitchen",
  Accessories: "accessories",
};

export function categoryFromSlug(slug: string): (typeof CATEGORIES)[number] | undefined {
  return CATEGORIES.find((c) => CATEGORY_SLUGS[c] === slug);
}

export function categoryHref(category: (typeof CATEGORIES)[number]): string {
  return `/category/${CATEGORY_SLUGS[category]}`;
}

export const PAYMENT_MODES = ["COD", "UPI"] as const;

export const FREE_SHIPPING_THRESHOLD = 499;
export const SHIPPING_FEE = 49;
export const MAX_QTY_PER_ITEM = 10;

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

import "server-only";

import { buildAdminProduct } from "@/lib/db/product-builder";
import type { AdminProduct, Category, MarginType } from "@/types";

interface SeedRow {
  slug: string;
  title: string;
  category: Category;
  description: string;
  meeshoPid: string;
  cost: number;
  marginType: MarginType;
  margin: number;
  sizes: string[];
  colors: string[];
  trending?: boolean;
  inStock?: boolean;
  daysAgo: number;
  rating: number;
  material: string;
  soldOut?: string[];
}

const SHOE_SIZES = ["6", "7", "8", "9", "10"];
const WOMEN_SHOE_SIZES = ["4", "5", "6", "7", "8"];
const CLOTH_SIZES = ["S", "M", "L", "XL", "XXL"];

const ROWS: SeedRow[] = [
  {
    slug: "jaipuri-embroidered-flat-sandals",
    rating: 4.3,
    material: "Faux leather, cotton thread embroidery",
    title: "Jaipuri Embroidered Flat Sandals",
    category: "Footwear",
    description:
      "Lightweight flat sandals with hand-style Rajasthani embroidery and a cushioned insole. Easy to pair with kurtis, jeans or sarees.",
    meeshoPid: "3k9x2a",
    cost: 169,
    marginType: "fixed",
    margin: 120,
    sizes: WOMEN_SHOE_SIZES,
    colors: ["Tan", "Black", "Maroon"],
    trending: true,
    daysAgo: 3,
  },
  {
    slug: "mens-casual-canvas-sneakers",
    rating: 4.1,
    material: "Canvas upper, rubber sole",
    soldOut: ["10"],
    title: "Men's Casual Canvas Sneakers",
    category: "Footwear",
    description:
      "Everyday lace-up sneakers with breathable canvas upper and a flexible rubber sole. Comfortable for long walks and daily wear.",
    meeshoPid: "4b7m1q",
    cost: 245,
    marginType: "percentage",
    margin: 45,
    sizes: SHOE_SIZES,
    colors: ["White", "Navy", "Grey"],
    trending: true,
    daysAgo: 10,
  },
  {
    slug: "women-block-heel-sandals",
    rating: 4.0,
    material: "Synthetic upper, TPR sole",
    title: "Women's Block Heel Sandals",
    category: "Footwear",
    description:
      "Comfortable 2-inch block heels with a soft ankle strap. Stable, stylish and suited to festive and office wear.",
    meeshoPid: "2h5t8c",
    cost: 210,
    marginType: "fixed",
    margin: 140,
    sizes: WOMEN_SHOE_SIZES,
    colors: ["Beige", "Black", "Gold"],
    daysAgo: 21,
  },
  {
    slug: "mens-slip-on-loafers",
    rating: 3.9,
    material: "Synthetic leather",
    title: "Men's Slip-On Loafers",
    category: "Footwear",
    description:
      "Smart slip-on loafers in a soft synthetic leather finish with a lightweight anti-skid sole.",
    meeshoPid: "5d2k7w",
    cost: 280,
    marginType: "percentage",
    margin: 40,
    sizes: SHOE_SIZES,
    colors: ["Brown", "Black"],
    daysAgo: 35,
    inStock: false,
  },
  {
    slug: "cotton-anarkali-kurti-set",
    rating: 4.4,
    material: "Cotton",
    soldOut: ["XXL"],
    title: "Cotton Anarkali Kurti Set with Dupatta",
    category: "Ethnic Wear",
    description:
      "Flared printed Anarkali kurti with matching palazzo and dupatta in soft breathable cotton. Machine washable.",
    meeshoPid: "1p8v3n",
    cost: 389,
    marginType: "percentage",
    margin: 40,
    sizes: CLOTH_SIZES,
    colors: ["Mustard", "Teal", "Pink"],
    trending: true,
    daysAgo: 2,
  },
  {
    slug: "bandhani-print-dupatta",
    rating: 4.2,
    material: "Chiffon",
    title: "Rajasthani Bandhani Print Dupatta",
    category: "Ethnic Wear",
    description:
      "Soft chiffon dupatta with traditional bandhani print and gota-style border. 2.2 metres long.",
    meeshoPid: "6c4r9z",
    cost: 129,
    marginType: "fixed",
    margin: 100,
    sizes: [],
    colors: ["Red", "Green", "Yellow", "Pink"],
    trending: true,
    daysAgo: 7,
  },
  {
    slug: "mens-cotton-kurta-pajama-set",
    rating: 4.3,
    material: "Cotton blend",
    title: "Men's Cotton Kurta Pajama Set",
    category: "Ethnic Wear",
    description:
      "Classic straight-fit kurta with a matching pajama in pure-feel cotton blend. Ideal for festivals, pooja and family functions.",
    meeshoPid: "7e1y5u",
    cost: 459,
    marginType: "percentage",
    margin: 35,
    sizes: CLOTH_SIZES,
    colors: ["White", "Sky Blue", "Cream"],
    daysAgo: 14,
  },
  {
    slug: "printed-palazzo-co-ord-set",
    rating: 4.0,
    material: "Rayon",
    title: "Printed Palazzo Co-ord Set",
    category: "Ethnic Wear",
    description:
      "Short kurti and wide-leg palazzo in a modern floral print. Rayon fabric that drapes beautifully.",
    meeshoPid: "8f6j2l",
    cost: 349,
    marginType: "fixed",
    margin: 180,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Navy", "Wine"],
    daysAgo: 28,
  },
  {
    slug: "stainless-steel-lunch-box-set",
    rating: 4.5,
    material: "Stainless steel, BPA-free lid",
    soldOut: ["Blue"],
    title: "Stainless Steel 3-Tier Lunch Box Set",
    category: "Home & Kitchen",
    description:
      "Leak-resistant 3-container stainless steel tiffin with carry handle and insulated bag. Microwave-safe containers.",
    meeshoPid: "9a3d6k",
    cost: 259,
    marginType: "percentage",
    margin: 50,
    sizes: [],
    colors: ["Silver", "Blue"],
    trending: true,
    daysAgo: 5,
  },
  {
    slug: "double-bedsheet-with-2-pillow-covers",
    rating: 4.2,
    material: "144 TC cotton",
    title: "Cotton Double Bedsheet with 2 Pillow Covers",
    category: "Home & Kitchen",
    description:
      "Fade-resistant 144 TC cotton bedsheet, 90 x 100 inches, with two matching pillow covers. Soft from the first wash.",
    meeshoPid: "2m7x4b",
    cost: 219,
    marginType: "fixed",
    margin: 130,
    sizes: [],
    colors: ["Floral Blue", "Jaipur Red", "Green Leaf"],
    daysAgo: 12,
  },
  {
    slug: "microfibre-cleaning-cloth-pack-of-6",
    rating: 4.1,
    material: "Microfibre",
    title: "Microfibre Cleaning Cloth, Pack of 6",
    category: "Home & Kitchen",
    description:
      "Super-absorbent, lint-free cloths for kitchen, car and glass. Reusable and machine washable.",
    meeshoPid: "3t9w1h",
    cost: 79,
    marginType: "fixed",
    margin: 60,
    sizes: [],
    colors: ["Assorted"],
    daysAgo: 40,
  },
  {
    slug: "borosilicate-glass-water-bottle-set",
    rating: 4.4,
    material: "Borosilicate glass",
    title: "Glass Water Bottle Set, 1L x 3",
    category: "Home & Kitchen",
    description:
      "Set of three 1-litre bottles with leak-proof caps. Fridge-friendly and easy to clean.",
    meeshoPid: "4v2g8s",
    cost: 199,
    marginType: "percentage",
    margin: 55,
    sizes: [],
    colors: ["Clear", "Blue Cap"],
    daysAgo: 18,
  },
  {
    slug: "women-sling-bag-vegan-leather",
    rating: 4.3,
    material: "Vegan leather",
    title: "Women's Sling Bag, Vegan Leather",
    category: "Accessories",
    description:
      "Compact sling bag with an adjustable strap and zip closure. Fits phone, wallet and essentials.",
    meeshoPid: "5x8n3f",
    cost: 149,
    marginType: "fixed",
    margin: 110,
    sizes: [],
    colors: ["Tan", "Black", "Pink"],
    trending: true,
    daysAgo: 4,
  },
  {
    slug: "mens-analog-wrist-watch",
    rating: 4.0,
    material: "Alloy case, PU strap",
    title: "Men's Analog Wrist Watch",
    category: "Accessories",
    description:
      "Minimal analog watch with a stainless-steel look case, date window and soft strap. Water-resistant for daily splashes.",
    meeshoPid: "6y1c7r",
    cost: 239,
    marginType: "percentage",
    margin: 60,
    sizes: [],
    colors: ["Black", "Brown", "Blue"],
    daysAgo: 25,
  },
  {
    slug: "oxidised-silver-jhumka-earrings",
    rating: 4.5,
    material: "Oxidised alloy",
    title: "Oxidised Silver Jhumka Earrings",
    category: "Accessories",
    description:
      "Traditional oxidised jhumkas with intricate detailing. Lightweight, nickel-free and perfect with ethnic outfits.",
    meeshoPid: "7z4q9d",
    cost: 59,
    marginType: "fixed",
    margin: 80,
    sizes: [],
    colors: ["Silver", "Antique Gold"],
    trending: true,
    daysAgo: 1,
  },
  {
    slug: "mens-bifold-wallet",
    rating: 4.1,
    material: "Faux leather",
    title: "Men's Bifold Wallet with Card Slots",
    category: "Accessories",
    description:
      "Slim bifold wallet with 6 card slots, a coin pocket and a note compartment in textured faux leather.",
    meeshoPid: "8w5b2j",
    cost: 99,
    marginType: "percentage",
    margin: 70,
    sizes: [],
    colors: ["Brown", "Black"],
    daysAgo: 30,
  },
];

const HIGHLIGHTS: Record<Category, string[]> = {
  Footwear: ["Lightweight and comfortable for all-day wear", "Anti-skid sole", "Easy to clean"],
  "Ethnic Wear": ["Soft, breathable fabric", "Colour-fast print", "Machine washable"],
  "Home & Kitchen": ["Durable everyday build", "Easy to clean and maintain", "Quality checked before dispatch"],
  Accessories: ["Lightweight and stylish", "Goes with casual and festive looks", "Quality checked before dispatch"],
};

function buildSeed(): AdminProduct[] {
  const now = Date.now();
  return ROWS.map((row, index) =>
    buildAdminProduct(
      {
        title: row.title,
        description: row.description,
        category: row.category,
        sourceUrl: `https://www.meesho.com/${row.slug}/p/${row.meeshoPid}`,
        images: [1, 2, 3].map((n) => `/products/${row.slug}-${n}.svg`),
        sizes: row.sizes,
        colors: row.colors,
        meeshoCost: row.cost,
        marginType: row.marginType,
        marginValue: row.margin,
        mrp: null,
        isTrending: row.trending ?? false,
        inStock: row.inStock ?? true,
        rating: row.rating,
        highlights: HIGHLIGHTS[row.category],
        specs: [
          { label: "Material", value: row.material },
          { label: "Country of Origin", value: "India" },
        ],
        soldOutOptions: row.soldOut ?? [],
        meeshoProductId: row.meeshoPid,
      },
      {
        id: `p-${String(index + 1).padStart(3, "0")}`,
        slug: row.slug,
        createdAt: new Date(now - row.daysAgo * 86_400_000).toISOString(),
      },
    ),
  );
}

let cache: AdminProduct[] | null = null;

/** Seed catalogue. Server-only: contains private supplier data. Returns a fresh copy each call. */
export function getSeedAdminProducts(): AdminProduct[] {
  cache ??= buildSeed();
  return cache.map((p) => structuredClone(p));
}

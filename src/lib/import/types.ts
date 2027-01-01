/** Raw product data pulled from a Meesho page, a scraper API, or an uploaded file. */
export interface ScrapedProduct {
  title: string;
  /** Supplier price in INR, or null when it couldn't be found. */
  supplierPrice: number | null;
  images: string[];
  category: string | null;
  /** Raw text, possibly with "Key: Value" lines. */
  description: string;
  rating: number | null;
  sizes: string[];
  colors: string[];
  sourceUrl: string | null;
  meeshoProductId: string | null;
  inStock: boolean;
}

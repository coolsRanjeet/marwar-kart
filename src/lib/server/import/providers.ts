import "server-only";

import { normalizeScrapedItem } from "@/lib/import/normalize";
import { parseMeeshoUrl } from "@/lib/import/meesho-url";
import { parseProductPage } from "@/lib/import/parse-page";
import type { ScrapedProduct } from "@/lib/import/types";

export class ImportError extends Error {}

export interface ScrapeProvider {
  /** Shown in the admin UI. */
  name: "scrapingbee" | "apify" | "direct";
  scrape(url: string): Promise<ScrapedProduct>;
}

const MAX_HTML_CHARS = 3_000_000;

function fromHtml(html: string, url: string): ScrapedProduct {
  const product = parseProductPage(html.slice(0, MAX_HTML_CHARS));
  if (!product) {
    throw new ImportError("Couldn't find product details on that page. Try a scraper provider or the file import.");
  }
  return { ...product, sourceUrl: product.sourceUrl ?? url };
}

/** ScrapingBee renders the page in a real browser and returns the HTML. */
function scrapingBee(apiKey: string): ScrapeProvider {
  return {
    name: "scrapingbee",
    async scrape(url) {
      const endpoint = new URL("https://app.scrapingbee.com/api/v1/");
      endpoint.searchParams.set("api_key", apiKey);
      endpoint.searchParams.set("url", url);
      endpoint.searchParams.set("render_js", "true");
      endpoint.searchParams.set("country_code", "in");
      const res = await fetch(endpoint, { signal: AbortSignal.timeout(55_000), cache: "no-store" });
      if (!res.ok) throw new ImportError(`ScrapingBee returned HTTP ${res.status}.`);
      return fromHtml(await res.text(), url);
    },
  };
}

/**
 * Runs an Apify actor synchronously and reads its dataset. Set APIFY_ACTOR_ID to an actor that
 * accepts `startUrls` (for example a Meesho scraper from the Apify Store). Items are mapped
 * leniently, or parsed as HTML when the actor returns a page body.
 */
function apify(token: string, actorId: string): ScrapeProvider {
  return {
    name: "apify",
    async scrape(url) {
      const res = await fetch(
        `https://api.apify.com/v2/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?timeout=80`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ startUrls: [{ url }], urls: [url], url }),
          signal: AbortSignal.timeout(90_000),
          cache: "no-store",
        },
      );
      if (!res.ok) throw new ImportError(`Apify returned HTTP ${res.status}.`);
      const items = (await res.json()) as unknown;
      const first = Array.isArray(items) ? (items[0] as Record<string, unknown> | undefined) : undefined;
      if (!first) throw new ImportError("Apify returned no data for that URL.");

      const direct = normalizeScrapedItem(first);
      if (direct) return { ...direct, sourceUrl: direct.sourceUrl ?? url };
      const html = typeof first.html === "string" ? first.html : typeof first.body === "string" ? first.body : "";
      if (html) return fromHtml(html, url);
      throw new ImportError("Apify returned data in a format this importer doesn't recognise.");
    },
  };
}

/**
 * No-key fallback: a plain server-side fetch. Meesho often blocks this, so failures are expected.
 * Redirects are followed manually and must stay on meesho.com.
 */
function direct(): ScrapeProvider {
  return {
    name: "direct",
    async scrape(url) {
      let current = url;
      for (let hop = 0; hop < 4; hop += 1) {
        if (!parseMeeshoUrl(current)) throw new ImportError("Redirected outside meesho.com.");
        const res = await fetch(current, {
          redirect: "manual",
          cache: "no-store",
          signal: AbortSignal.timeout(12_000),
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36",
            "Accept-Language": "en-IN,en;q=0.9",
            Accept: "text/html,application/xhtml+xml",
          },
        });
        if (res.status >= 300 && res.status < 400) {
          const location = res.headers.get("location");
          if (!location) break;
          current = new URL(location, current).toString();
          continue;
        }
        if (!res.ok) {
          throw new ImportError(
            `Meesho blocked the request (HTTP ${res.status}). Add SCRAPINGBEE_API_KEY or APIFY_API_TOKEN, or use the file import.`,
          );
        }
        return fromHtml(await res.text(), url);
      }
      throw new ImportError("Too many redirects.");
    },
  };
}

export function getScrapeProvider(): ScrapeProvider {
  const bee = process.env.SCRAPINGBEE_API_KEY?.trim();
  if (bee) return scrapingBee(bee);
  const token = process.env.APIFY_API_TOKEN?.trim();
  const actor = process.env.APIFY_ACTOR_ID?.trim();
  if (token && actor) return apify(token, actor);
  return direct();
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { parseMeeshoUrl } from "@/lib/import/meesho-url";
import { buildStagedDraft } from "@/lib/import/staging";
import type { StagedProduct } from "@/types";
import { requireAdmin, storeErrorResponse } from "@/lib/server/admin-guard";
import { ImportError, getScrapeProvider } from "@/lib/server/import/providers";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const bodySchema = z.object({ urls: z.array(z.string().trim().min(1).max(500)).min(1).max(10) });

type Result = { url: string; ok: true; draft: StagedProduct } | { url: string; ok: false; error: string };

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (!rateLimit(`import:${clientIp(request.headers)}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many import requests. Wait a few minutes." }, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Send 1 to 10 Meesho product URLs." }, { status: 400 });
  }

  try {
    const store = getStore();
    const [settings, existing] = await Promise.all([store.getSettings(), store.listProducts()]);
    const provider = getScrapeProvider();
    const urls = [...new Set(parsed.data.urls)];

    const scrapeOne = async (raw: string): Promise<Result> => {
      const meesho = parseMeeshoUrl(raw);
      if (!meesho) return { url: raw, ok: false, error: "Not a meesho.com product link." };
      try {
        const scraped = await provider.scrape(meesho.sourceUrl);
        const draft = buildStagedDraft({ ...scraped, sourceUrl: meesho.sourceUrl }, settings, existing);
        return { url: raw, ok: true, draft };
      } catch (error) {
        const message = error instanceof ImportError ? error.message : "Could not fetch that page.";
        return { url: raw, ok: false, error: message };
      }
    };

    // Small concurrency so a batch finishes inside the function time limit.
    const results: Result[] = [];
    for (let i = 0; i < urls.length; i += 3) {
      results.push(...(await Promise.all(urls.slice(i, i + 3).map(scrapeOne))));
    }
    return NextResponse.json({ provider: provider.name, results });
  } catch (error) {
    return storeErrorResponse(error);
  }
}

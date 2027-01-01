import { NextResponse } from "next/server";
import { productToInput } from "@/lib/db/product-builder";
import { applyImport } from "@/lib/import/staging";
import { adminProductInputSchema, publishRequestSchema } from "@/lib/validation";
import { requireAdmin, requireDurableStore, storeErrorResponse } from "@/lib/server/admin-guard";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

/** Publishes staged imports. Matches existing products by Meesho id / source URL so nothing is duplicated. */
export async function POST(request: Request) {
  const denied = (await requireAdmin()) ?? requireDurableStore();
  if (denied) return denied;

  const parsed = publishRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid import data" }, { status: 400 });
  }

  try {
    const store = getStore();
    const outcome = applyImport(await store.listProducts(), parsed.data.drafts);

    for (const product of outcome.toUpsert) {
      const check = adminProductInputSchema.safeParse(productToInput(product));
      if (!check.success) {
        return NextResponse.json(
          { error: `"${product.title}": ${check.error.issues[0]?.message ?? "invalid"}` },
          { status: 400 },
        );
      }
    }
    await store.upsertProducts(outcome.toUpsert);
    return NextResponse.json({ created: outcome.created, updated: outcome.updated });
  } catch (error) {
    return storeErrorResponse(error);
  }
}

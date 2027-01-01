import { NextResponse } from "next/server";
import { buildAdminProduct, newId, uniqueSlug } from "@/lib/db/product-builder";
import { adminProductInputSchema } from "@/lib/validation";
import { requireAdmin, requireDurableStore, storeErrorResponse } from "@/lib/server/admin-guard";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

/** Full catalogue with private supplier data. In memory mode this is the seed catalogue. */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const store = getStore();
    return NextResponse.json(
      { products: await store.listProducts(), mode: store.mode },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return storeErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const denied = (await requireAdmin()) ?? requireDurableStore();
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as { input?: unknown } | null;
  const parsed = adminProductInputSchema.safeParse(body?.input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid product" }, { status: 400 });
  }

  try {
    const store = getStore();
    const existing = await store.listProducts();
    const product = buildAdminProduct(parsed.data, {
      id: newId(),
      slug: uniqueSlug(parsed.data.title, existing.map((p) => p.slug)),
      createdAt: new Date().toISOString(),
    });
    await store.upsertProducts([product]);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return storeErrorResponse(error);
  }
}

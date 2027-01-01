import { NextResponse } from "next/server";
import { buildAdminProduct } from "@/lib/db/product-builder";
import { adminProductInputSchema } from "@/lib/validation";
import { requireAdmin, requireDurableStore, storeErrorResponse } from "@/lib/server/admin-guard";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Ctx) {
  const denied = (await requireAdmin()) ?? requireDurableStore();
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as { input?: unknown } | null;
  const parsed = adminProductInputSchema.safeParse(body?.input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid product" }, { status: 400 });
  }

  try {
    const { id } = await params;
    const store = getStore();
    const existing = (await store.listProducts()).find((p) => p.id === id);
    if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const product = buildAdminProduct(parsed.data, {
      id: existing.id,
      slug: existing.slug,
      createdAt: existing.createdAt,
    });
    await store.upsertProducts([product]);
    return NextResponse.json({ product });
  } catch (error) {
    return storeErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const denied = (await requireAdmin()) ?? requireDurableStore();
  if (denied) return denied;
  try {
    const { id } = await params;
    await getStore().deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return storeErrorResponse(error);
  }
}

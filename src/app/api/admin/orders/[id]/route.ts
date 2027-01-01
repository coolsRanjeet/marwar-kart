import { NextResponse } from "next/server";
import { orderStatusSchema } from "@/lib/validation";
import { requireAdmin, requireDurableStore, storeErrorResponse } from "@/lib/server/admin-guard";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = (await requireAdmin()) ?? requireDurableStore();
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as { status?: unknown } | null;
  const status = orderStatusSchema.safeParse(body?.status);
  if (!status.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  try {
    const { id } = await params;
    const order = await getStore().updateOrderStatus(id, status.data);
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    return NextResponse.json({ order });
  } catch (error) {
    return storeErrorResponse(error);
  }
}

import { NextResponse } from "next/server";
import { settingsSchema } from "@/lib/settings";
import { requireAdmin, storeErrorResponse } from "@/lib/server/admin-guard";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const store = getStore();
    return NextResponse.json({ settings: await store.getSettings(), mode: store.mode });
  } catch (error) {
    return storeErrorResponse(error);
  }
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid settings" }, { status: 400 });
  }
  try {
    const store = getStore();
    return NextResponse.json({ settings: await store.saveSettings(parsed.data), mode: store.mode });
  } catch (error) {
    return storeErrorResponse(error);
  }
}

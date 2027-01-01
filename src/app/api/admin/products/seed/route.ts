import { NextResponse } from "next/server";
import { getSeedAdminProducts } from "@/lib/db/seed";
import { requireAdmin, requireDurableStore, storeErrorResponse } from "@/lib/server/admin-guard";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

/** Loads the sample catalogue into an empty Supabase products table. */
export async function POST() {
  const denied = (await requireAdmin()) ?? requireDurableStore();
  if (denied) return denied;
  try {
    const store = getStore();
    if ((await store.listProducts()).length > 0) {
      return NextResponse.json({ error: "The catalogue isn't empty." }, { status: 409 });
    }
    const samples = getSeedAdminProducts();
    await store.upsertProducts(samples);
    return NextResponse.json({ count: samples.length });
  } catch (error) {
    return storeErrorResponse(error);
  }
}

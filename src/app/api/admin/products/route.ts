import { NextResponse } from "next/server";
import { getSeedAdminProducts } from "@/lib/db/seed";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";

export const dynamic = "force-dynamic";

/** Seed catalogue with private supplier data. Admin cookie required. */
export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(
    { products: getSeedAdminProducts() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

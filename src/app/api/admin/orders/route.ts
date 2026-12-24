import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { listOrders } from "@/lib/server/order-store";

export const dynamic = "force-dynamic";

/** Recent orders buffered by this server instance, including private supplier data. */
export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ orders: listOrders() }, { headers: { "Cache-Control": "no-store" } });
}

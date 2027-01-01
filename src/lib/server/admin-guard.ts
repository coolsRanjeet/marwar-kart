import "server-only";

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/admin-auth";
import { getStore } from "@/lib/server/store";
import { StoreUnsupportedError } from "@/lib/server/store/types";

/** Returns a 401 response when the caller isn't logged in, otherwise null. */
export async function requireAdmin(): Promise<NextResponse | null> {
  if (await isAdminAuthenticated()) return null;
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

/** Returns a 409 response unless Supabase is configured. */
export function requireDurableStore(): NextResponse | null {
  if (getStore().mode === "supabase") return null;
  return NextResponse.json(
    { error: "Connect Supabase to manage products for customers. See the README." },
    { status: 409 },
  );
}

export function storeErrorResponse(error: unknown): NextResponse {
  if (error instanceof StoreUnsupportedError) {
    return NextResponse.json({ error: error.message }, { status: 409 });
  }
  console.error("[admin]", error instanceof Error ? error.message : error);
  return NextResponse.json({ error: "The database request failed. Check the server logs." }, { status: 500 });
}

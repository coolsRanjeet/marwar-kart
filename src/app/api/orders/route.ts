import { NextResponse } from "next/server";
import { OrderError, placeOrder, toPublicOrder } from "@/lib/server/order-service";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { orderRequestSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!rateLimit(`order:${clientIp(request.headers)}`, 10, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many orders from this device. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = orderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted details.",
        shippingErrors: parsed.error.issues
          .filter((i) => i.path[0] === "shipping" && typeof i.path[1] === "string")
          .reduce<Record<string, string>>((acc, i) => {
            const field = String(i.path[1]);
            acc[field] ??= i.message;
            return acc;
          }, {}),
      },
      { status: 400 },
    );
  }

  try {
    const { order, notified } = await placeOrder(parsed.data);
    return NextResponse.json({ order: toPublicOrder(order), notified }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("[orders] unexpected error", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

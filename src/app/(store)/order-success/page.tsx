import type { Metadata } from "next";
import { OrderSuccess } from "@/components/store/OrderSuccess";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default function OrderSuccessPage() {
  return (
    <div className="px-4 py-8">
      <OrderSuccess />
    </div>
  );
}

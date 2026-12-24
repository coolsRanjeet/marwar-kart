import { Clock, IndianRupee, Package, TrendingUp, type LucideIcon } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { AdminOrder } from "@/types";

export function computeStats(orders: AdminOrder[]) {
  const active = orders.filter((o) => o.status !== "RTO/Cancelled");
  return {
    revenue: active.reduce((sum, o) => sum + o.total, 0),
    totalOrders: orders.length,
    profit: active.reduce((sum, o) => sum + o.netProfit, 0),
    pending: orders.filter((o) => o.status === "New" || o.status === "Ordered on Meesho").length,
  };
}

function Card({ icon: Icon, label, value, note }: { icon: LucideIcon; label: string; value: string; note: string }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between text-ink-500">
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
        <Icon className="h-4 w-4" />
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
      <p className="mt-0.5 text-xs text-ink-400">{note}</p>
    </div>
  );
}

export function StatCards({ orders }: { orders: AdminOrder[] }) {
  const s = computeStats(orders);
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Card icon={IndianRupee} label="Total Revenue" value={formatINR(s.revenue)} note="Excludes RTO/Cancelled" />
      <Card icon={Package} label="Total Orders" value={String(s.totalOrders)} note="All time" />
      <Card icon={TrendingUp} label="Est. Net Profit" value={formatINR(s.profit)} note="Item margins, excl. shipping fee" />
      <Card icon={Clock} label="Pending Orders" value={String(s.pending)} note="New + Ordered on Meesho" />
    </div>
  );
}

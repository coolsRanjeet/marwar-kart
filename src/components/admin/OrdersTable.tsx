"use client";

import { ArrowRight, Check, Copy, ExternalLink, RefreshCw } from "lucide-react";
import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatAddress, formatDateTime, formatINR } from "@/lib/format";
import type { AdminOrder, OrderStatus } from "@/types";

interface Props {
  orders: AdminOrder[];
  refreshing: boolean;
  onRefresh: () => void;
  onStatusChange: (order: AdminOrder, status: OrderStatus) => void;
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  New: "bg-blue-100 text-blue-800",
  "Ordered on Meesho": "bg-amber-100 text-amber-800",
  Shipped: "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  "RTO/Cancelled": "bg-red-100 text-red-800",
};

function nextStatus(status: OrderStatus): OrderStatus | null {
  const flow: OrderStatus[] = ["New", "Ordered on Meesho", "Shipped", "Delivered"];
  const i = flow.indexOf(status);
  return i >= 0 && i < flow.length - 1 ? flow[i + 1] : null;
}

export function OrdersTable({ orders, refreshing, onRefresh, onStatusChange }: Props) {
  const [filter, setFilter] = useState<OrderStatus | "All">("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible = filter === "All" ? orders : orders.filter((o) => o.status === filter);

  const copyAddress = async (order: AdminOrder) => {
    if (await copyText(formatAddress(order.shipping))) {
      setCopiedId(order.id);
      setTimeout(() => setCopiedId((id) => (id === order.id ? null : id)), 1500);
    }
  };

  return (
    <section aria-label="Order tracker">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold">Orders ({visible.length})</h2>
        <button type="button" onClick={onRefresh} disabled={refreshing} className="btn-outline btn-sm">
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter by status">
        {(["All", ...ORDER_STATUSES] as const).map((s) => {
          const count = s === "All" ? orders.length : orders.filter((o) => o.status === s).length;
          return (
            <button key={s} type="button" onClick={() => setFilter(s)} aria-pressed={filter === s} className={`chip ${filter === s ? "chip-active" : ""}`}>
              {s} ({count})
            </button>
          );
        })}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-ink-900/10 bg-sand-100 text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">Customer</th>
              <th className="px-3 py-2">Items</th>
              <th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-900/10">
            {visible.map((o) => {
              const next = nextStatus(o.status);
              return (
                <tr key={o.id} className="align-top">
                  <td className="px-3 py-3">
                    <p className="font-mono font-semibold">{o.id}</p>
                    <p className="text-xs text-ink-400">{formatDateTime(o.createdAt)}</p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-medium">{o.shipping.fullName}</p>
                    <a href={`tel:${o.shipping.phone}`} className="text-xs text-brand-700 underline">{o.shipping.phone}</a>
                    <p className="text-xs text-ink-500">{o.shipping.city}, {o.shipping.state} - {o.shipping.pincode}</p>
                  </td>
                  <td className="px-3 py-3">
                    <ul className="space-y-1">
                      {o.items.map((i, idx) => (
                        <li key={`${i.productId}-${idx}`} className="text-xs">
                          <span className="font-medium">{i.title}</span>
                          <span className="text-ink-500"> · {[i.size, i.color].filter(Boolean).join(", ") || "-"} · ×{i.quantity}</span>
                          <span className="block text-ink-400">cost {formatINR(i.meeshoCost)} · profit {formatINR(i.profitPerUnit * i.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-semibold tabular-nums">{formatINR(o.total)}</p>
                    <p className="text-xs text-ink-500">{o.paymentMode}</p>
                    <p className="text-xs text-green-700">+{formatINR(o.netProfit)}</p>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[o.status]}`}>{o.status}</span>
                    <div className="mt-2 flex flex-col gap-1.5">
                      {next && (
                        <button type="button" onClick={() => onStatusChange(o, next)} className="btn-dark btn-sm justify-start">
                          <ArrowRight className="h-3.5 w-3.5" /> {next}
                        </button>
                      )}
                      <select aria-label={`Set status for ${o.id}`} value={o.status} onChange={(e) => onStatusChange(o, e.target.value as OrderStatus)} className="field py-1 text-xs md:text-xs">
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-col items-end gap-1.5">
                      <button type="button" onClick={() => copyAddress(o)} className="btn-outline btn-sm">
                        {copiedId === o.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedId === o.id ? "Copied" : "Copy Address"}
                      </button>
                      {o.items.map((i, idx) => (
                        <a key={`${i.productId}-${idx}`} href={i.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm" aria-label={`Open Meesho page for ${i.title}`}>
                          <ExternalLink className="h-3.5 w-3.5" /> Meesho{o.items.length > 1 ? ` #${idx + 1}` : ""}
                        </a>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-ink-500">
                  {orders.length === 0 ? "No orders yet. New orders appear here and in your Telegram chat." : "No orders with this status."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

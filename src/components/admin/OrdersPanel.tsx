"use client";

import { useAdmin } from "@/components/admin/AdminContext";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { StatCards } from "@/components/admin/StatCards";
import type { AdminOrder, OrderStatus } from "@/types";

export function OrdersPanel() {
  const { repos, orders, setOrders, refreshing, reloadOrders, fail, ok } = useAdmin();

  const changeStatus = async (order: AdminOrder, status: OrderStatus) => {
    try {
      await repos.orders.updateStatus(order.id, status);
      setOrders(await repos.orders.list());
      ok(`${order.id} marked ${status}`);
    } catch (error) {
      fail(error);
    }
  };

  return (
    <>
      <StatCards orders={orders} />
      <OrdersTable orders={orders} refreshing={refreshing} onRefresh={() => void reloadOrders()} onStatusChange={changeStatus} />
    </>
  );
}

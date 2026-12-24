"use client";

import { Loader2, LogOut } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { ProductModal } from "@/components/admin/ProductModal";
import { ProductsTable } from "@/components/admin/ProductsTable";
import { StatCards } from "@/components/admin/StatCards";
import { createLocalAdminRepositories } from "@/lib/db/local-admin-repository";
import { productToInput } from "@/lib/db/product-builder";
import type { AdminProductInput } from "@/lib/validation";
import type { AdminOrder, AdminProduct, MarginType, OrderStatus } from "@/types";

type AuthState = "checking" | "out" | "in";
type Tab = "orders" | "products";

class Unauthorized extends Error {}

async function fetchAdminJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (res.status === 401) throw new Unauthorized();
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as T;
}

function Dashboard({ onLoggedOut }: { onLoggedOut: () => void }) {
  const repos = useMemo(
    () =>
      createLocalAdminRepositories(async () => {
        const data = await fetchAdminJson<{ products: AdminProduct[] }>("/api/admin/products");
        return data.products;
      }),
    [],
  );

  const [tab, setTab] = useState<Tab>("orders");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [modal, setModal] = useState<{ product: AdminProduct | null } | null>(null);

  const report = useCallback(
    (error: unknown) => {
      if (error instanceof Unauthorized) return onLoggedOut();
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Something went wrong" });
    },
    [onLoggedOut],
  );

  const ok = (text: string) => setNotice({ kind: "ok", text });

  const refreshOrders = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await fetchAdminJson<{ orders: AdminOrder[] }>("/api/admin/orders");
      setOrders(await repos.orders.merge(data.orders));
    } catch (error) {
      report(error);
    } finally {
      setRefreshing(false);
    }
  }, [repos, report]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await repos.products.list();
        if (!cancelled) setProducts(list);
        const data = await fetchAdminJson<{ orders: AdminOrder[] }>("/api/admin/orders");
        const merged = await repos.orders.merge(data.orders);
        if (!cancelled) setOrders(merged);
      } catch (error) {
        if (!cancelled) report(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [repos, report]);

  // Pull new orders when the tab regains focus.
  useEffect(() => {
    const onFocus = () => void refreshOrders();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshOrders]);

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      setProducts(await repos.products.list());
      ok(success);
    } catch (error) {
      report(error);
    }
  };

  const saveProduct = async (input: AdminProductInput) => {
    if (modal?.product) {
      await repos.products.update(modal.product.id, input);
    } else {
      await repos.products.create(input);
    }
    setProducts(await repos.products.list());
    ok(modal?.product ? "Product updated" : "Product added");
    setModal(null);
  };

  const changeStatus = async (order: AdminOrder, status: OrderStatus) => {
    try {
      await repos.orders.updateStatus(order.id, status);
      setOrders(await repos.orders.list());
    } catch (error) {
      report(error);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => undefined);
    onLoggedOut();
  };

  return (
    <div className="min-h-screen bg-sand-100">
      <header className="border-b border-ink-900/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="font-display text-xl font-bold">Marwar Kart Admin</h1>
            <Link href="/" className="text-xs text-brand-700 underline">View storefront</Link>
          </div>
          <button type="button" onClick={logout} className="btn-outline btn-sm">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5">
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Product edits are saved in this browser (localStorage) and do not change the public storefront until you connect Supabase. See the README.
        </p>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-ink-400" aria-label="Loading" /></div>
        ) : (
          <>
            <StatCards orders={orders} />

            {notice && (
              <div className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${notice.kind === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`} role={notice.kind === "error" ? "alert" : "status"}>
                {notice.text}
                <button type="button" className="underline" onClick={() => setNotice(null)}>Dismiss</button>
              </div>
            )}

            <div className="flex gap-2" role="tablist" aria-label="Admin sections">
              {(["orders", "products"] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`chip ${tab === t ? "chip-active" : ""}`}>
                  {t === "orders" ? "Orders" : "Products"}
                </button>
              ))}
            </div>

            {tab === "orders" ? (
              <OrdersTable orders={orders} refreshing={refreshing} onRefresh={() => void refreshOrders()} onStatusChange={changeStatus} />
            ) : (
              <ProductsTable
                products={products}
                onAdd={() => setModal({ product: null })}
                onEdit={(p) => setModal({ product: p })}
                onToggleStock={(p, inStock) => void run(() => repos.products.setInStock(p.id, inStock), inStock ? "Marked in stock" : "Marked out of stock")}
                onQuickPricing={async (p, marginType: MarginType, marginValue: number) => {
                  await repos.products.update(p.id, { ...productToInput(p), marginType, marginValue });
                  setProducts(await repos.products.list());
                  ok("Pricing updated");
                }}
                onDuplicate={(p) => void run(() => repos.products.duplicate(p.id), "Duplicated as out of stock. Edit it to publish.")}
                onDelete={(p) => {
                  if (window.confirm(`Delete "${p.title}"? This cannot be undone.`)) {
                    void run(() => repos.products.remove(p.id), "Product deleted");
                  }
                }}
              />
            )}
          </>
        )}
      </main>

      {modal && <ProductModal product={modal.product} onClose={() => setModal(null)} onSave={saveProduct} />}
    </div>
  );
}

export function AdminApp() {
  const [auth, setAuth] = useState<AuthState>("checking");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ authenticated: boolean }>)
      .then((d) => {
        if (!cancelled) setAuth(d.authenticated ? "in" : "out");
      })
      .catch(() => {
        if (!cancelled) setAuth("out");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loggedOut = useCallback(() => setAuth("out"), []);

  if (auth === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-400" aria-label="Loading" />
      </div>
    );
  }
  if (auth === "out") return <AdminLogin onSuccess={() => setAuth("in")} />;
  return <Dashboard onLoggedOut={loggedOut} />;
}
